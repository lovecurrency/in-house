from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid

from app.database import get_db
from app.models import Customer
from app.schemas import CustomerCreate, CustomerResponse

router = APIRouter(prefix="/api/customers", tags=["customers"])


@router.post("/", response_model=CustomerResponse, status_code=status.HTTP_201_CREATED)
def create_customer(customer: CustomerCreate, db: Session = Depends(get_db)):
    """
    Register a new customer for HP Gas cylinder booking
    """
    # Check if email already exists
    existing_customer = db.query(Customer).filter(Customer.email == customer.email).first()
    if existing_customer:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    # Check if consumer number already exists
    existing_consumer = db.query(Customer).filter(
        Customer.consumer_number == customer.consumer_number
    ).first()
    if existing_consumer:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Consumer number already registered"
        )

    # Generate unique customer ID
    customer_id = f"HPGAS{str(uuid.uuid4())[:8].upper()}"

    # Create new customer
    db_customer = Customer(
        customer_id=customer_id,
        **customer.model_dump()
    )
    db.add(db_customer)
    db.commit()
    db.refresh(db_customer)

    return db_customer


@router.get("/{customer_id}", response_model=CustomerResponse)
def get_customer(customer_id: str, db: Session = Depends(get_db)):
    """
    Get customer details by customer ID
    """
    customer = db.query(Customer).filter(Customer.customer_id == customer_id).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found"
        )
    return customer


@router.get("/consumer/{consumer_number}", response_model=CustomerResponse)
def get_customer_by_consumer_number(consumer_number: str, db: Session = Depends(get_db)):
    """
    Get customer details by consumer number
    """
    customer = db.query(Customer).filter(Customer.consumer_number == consumer_number).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found with this consumer number"
        )
    return customer


@router.get("/", response_model=List[CustomerResponse])
def list_customers(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """
    List all customers (with pagination)
    """
    customers = db.query(Customer).offset(skip).limit(limit).all()
    return customers
