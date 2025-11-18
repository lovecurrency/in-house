from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional
from app.models import BookingStatus, CylinderType


# Customer Schemas
class CustomerBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    phone: str = Field(..., pattern=r"^\+?[0-9]{10,15}$")
    address: str = Field(..., min_length=5)
    city: str = Field(..., min_length=2)
    state: str = Field(..., min_length=2)
    pincode: str = Field(..., pattern=r"^[0-9]{6}$")
    consumer_number: str = Field(..., min_length=5, max_length=20)


class CustomerCreate(CustomerBase):
    pass


class CustomerResponse(CustomerBase):
    id: int
    customer_id: str
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Booking Schemas
class BookingBase(BaseModel):
    consumer_number: str = Field(..., min_length=5, max_length=20)
    cylinder_type: CylinderType
    quantity: int = Field(default=1, ge=1, le=5)
    delivery_address: str = Field(..., min_length=5)
    delivery_city: str = Field(..., min_length=2)
    delivery_state: str = Field(..., min_length=2)
    delivery_pincode: str = Field(..., pattern=r"^[0-9]{6}$")
    phone: str = Field(..., pattern=r"^\+?[0-9]{10,15}$")
    notes: Optional[str] = None


class BookingCreate(BookingBase):
    pass


class BookingUpdate(BaseModel):
    status: Optional[BookingStatus] = None
    expected_delivery_date: Optional[datetime] = None
    notes: Optional[str] = None


class BookingResponse(BookingBase):
    id: int
    booking_id: str
    customer_id: str
    status: BookingStatus
    price: float
    booking_date: datetime
    expected_delivery_date: Optional[datetime] = None
    delivered_date: Optional[datetime] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Response Schemas
class MessageResponse(BaseModel):
    message: str


class ErrorResponse(BaseModel):
    detail: str
