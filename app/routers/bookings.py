from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta
import uuid

from app.database import get_db
from app.models import Booking, Customer, BookingStatus, CylinderType
from app.schemas import BookingCreate, BookingResponse, BookingUpdate, MessageResponse

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


# Cylinder pricing (in INR)
CYLINDER_PRICES = {
    CylinderType.DOMESTIC_14_2_KG: 1103.00,
    CylinderType.DOMESTIC_5_KG: 703.00,
    CylinderType.COMMERCIAL_19_KG: 2355.00,
}


@router.post("/", response_model=BookingResponse, status_code=status.HTTP_201_CREATED)
def create_booking(booking: BookingCreate, db: Session = Depends(get_db)):
    """
    Create a new gas cylinder booking
    """
    # Verify customer exists by consumer number
    customer = db.query(Customer).filter(
        Customer.consumer_number == booking.consumer_number
    ).first()

    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found. Please register first with this consumer number."
        )

    # Generate unique booking ID
    booking_id = f"BK{str(uuid.uuid4())[:10].upper()}"

    # Calculate price
    price = CYLINDER_PRICES[booking.cylinder_type] * booking.quantity

    # Calculate expected delivery date (3-5 days from now)
    expected_delivery = datetime.now() + timedelta(days=4)

    # Create booking
    db_booking = Booking(
        booking_id=booking_id,
        customer_id=customer.customer_id,
        consumer_number=booking.consumer_number,
        cylinder_type=booking.cylinder_type,
        quantity=booking.quantity,
        delivery_address=booking.delivery_address,
        delivery_city=booking.delivery_city,
        delivery_state=booking.delivery_state,
        delivery_pincode=booking.delivery_pincode,
        phone=booking.phone,
        price=price,
        expected_delivery_date=expected_delivery,
        notes=booking.notes,
        status=BookingStatus.PENDING
    )

    db.add(db_booking)
    db.commit()
    db.refresh(db_booking)

    return db_booking


@router.get("/{booking_id}", response_model=BookingResponse)
def get_booking(booking_id: str, db: Session = Depends(get_db)):
    """
    Get booking details by booking ID
    """
    booking = db.query(Booking).filter(Booking.booking_id == booking_id).first()
    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )
    return booking


@router.get("/customer/{customer_id}", response_model=List[BookingResponse])
def get_customer_bookings(customer_id: str, db: Session = Depends(get_db)):
    """
    Get all bookings for a specific customer
    """
    bookings = db.query(Booking).filter(Booking.customer_id == customer_id).all()
    return bookings


@router.get("/consumer/{consumer_number}", response_model=List[BookingResponse])
def get_bookings_by_consumer_number(consumer_number: str, db: Session = Depends(get_db)):
    """
    Get all bookings by consumer number
    """
    bookings = db.query(Booking).filter(Booking.consumer_number == consumer_number).all()
    return bookings


@router.get("/", response_model=List[BookingResponse])
def list_bookings(
    skip: int = 0,
    limit: int = 100,
    status: BookingStatus = None,
    db: Session = Depends(get_db)
):
    """
    List all bookings with optional status filter (admin endpoint)
    """
    query = db.query(Booking)

    if status:
        query = query.filter(Booking.status == status)

    bookings = query.offset(skip).limit(limit).all()
    return bookings


@router.put("/{booking_id}", response_model=BookingResponse)
def update_booking(
    booking_id: str,
    booking_update: BookingUpdate,
    db: Session = Depends(get_db)
):
    """
    Update booking status and details
    """
    booking = db.query(Booking).filter(Booking.booking_id == booking_id).first()
    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )

    # Update fields if provided
    if booking_update.status is not None:
        booking.status = booking_update.status

        # Set delivered date if status is delivered
        if booking_update.status == BookingStatus.DELIVERED:
            booking.delivered_date = datetime.now()

    if booking_update.expected_delivery_date is not None:
        booking.expected_delivery_date = booking_update.expected_delivery_date

    if booking_update.notes is not None:
        booking.notes = booking_update.notes

    db.commit()
    db.refresh(booking)

    return booking


@router.delete("/{booking_id}", response_model=MessageResponse)
def cancel_booking(booking_id: str, db: Session = Depends(get_db)):
    """
    Cancel a booking (soft delete by changing status to CANCELLED)
    """
    booking = db.query(Booking).filter(Booking.booking_id == booking_id).first()
    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )

    if booking.status == BookingStatus.DELIVERED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot cancel a delivered booking"
        )

    if booking.status == BookingStatus.CANCELLED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Booking is already cancelled"
        )

    booking.status = BookingStatus.CANCELLED
    db.commit()

    return {"message": f"Booking {booking_id} has been cancelled successfully"}
