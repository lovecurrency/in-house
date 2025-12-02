// Customer Types
export interface Customer {
  id: number;
  customer_id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  consumer_number: string;
  created_at: string;
  updated_at: string;
}

export interface CustomerCreate {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  consumer_number: string;
}

// Booking Types
export type BookingStatus = 'pending' | 'confirmed' | 'delivered' | 'cancelled';
export type CylinderType = 'domestic_14.2kg' | 'domestic_5kg' | 'commercial_19kg';

export const CYLINDER_PRICES: Record<CylinderType, number> = {
  'domestic_14.2kg': 1103,
  'domestic_5kg': 703,
  'commercial_19kg': 2355,
};

export const CYLINDER_LABELS: Record<CylinderType, string> = {
  'domestic_14.2kg': 'Domestic 14.2 KG',
  'domestic_5kg': 'Domestic 5 KG',
  'commercial_19kg': 'Commercial 19 KG',
};

export interface Booking {
  id: number;
  booking_id: string;
  customer_id: string;
  consumer_number: string;
  cylinder_type: CylinderType;
  quantity: number;
  status: BookingStatus;
  delivery_address: string;
  delivery_city: string;
  delivery_state: string;
  delivery_pincode: string;
  phone: string;
  price: number;
  notes: string | null;
  booking_date: string;
  expected_delivery_date: string;
  delivered_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface BookingCreate {
  customer_id: string;
  consumer_number: string;
  cylinder_type: CylinderType;
  quantity: number;
  delivery_address: string;
  delivery_city: string;
  delivery_state: string;
  delivery_pincode: string;
  phone: string;
  notes?: string;
}

export interface BookingUpdate {
  status?: BookingStatus;
  expected_delivery_date?: string;
  notes?: string;
}

// API Response Types
export interface ApiError {
  detail: string;
}
