import axios from 'axios';
import type {
  Customer,
  CustomerCreate,
  Booking,
  BookingCreate,
  BookingUpdate,
  BookingStatus,
} from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Customer API
export const customerApi = {
  create: async (data: CustomerCreate): Promise<Customer> => {
    const response = await api.post<Customer>('/customers/', data);
    return response.data;
  },

  getById: async (customerId: string): Promise<Customer> => {
    const response = await api.get<Customer>(`/customers/${customerId}`);
    return response.data;
  },

  getByConsumerNumber: async (consumerNumber: string): Promise<Customer> => {
    const response = await api.get<Customer>(`/customers/consumer/${consumerNumber}`);
    return response.data;
  },

  getAll: async (skip = 0, limit = 100): Promise<Customer[]> => {
    const response = await api.get<Customer[]>('/customers/', {
      params: { skip, limit },
    });
    return response.data;
  },
};

// Booking API
export const bookingApi = {
  create: async (data: BookingCreate): Promise<Booking> => {
    const response = await api.post<Booking>('/bookings/', data);
    return response.data;
  },

  getById: async (bookingId: string): Promise<Booking> => {
    const response = await api.get<Booking>(`/bookings/${bookingId}`);
    return response.data;
  },

  getByCustomerId: async (customerId: string): Promise<Booking[]> => {
    const response = await api.get<Booking[]>(`/bookings/customer/${customerId}`);
    return response.data;
  },

  getByConsumerNumber: async (consumerNumber: string): Promise<Booking[]> => {
    const response = await api.get<Booking[]>(`/bookings/consumer/${consumerNumber}`);
    return response.data;
  },

  getAll: async (status?: BookingStatus, skip = 0, limit = 100): Promise<Booking[]> => {
    const response = await api.get<Booking[]>('/bookings/', {
      params: { status, skip, limit },
    });
    return response.data;
  },

  update: async (bookingId: string, data: BookingUpdate): Promise<Booking> => {
    const response = await api.put<Booking>(`/bookings/${bookingId}`, data);
    return response.data;
  },

  cancel: async (bookingId: string): Promise<Booking> => {
    const response = await api.delete<Booking>(`/bookings/${bookingId}`);
    return response.data;
  },
};

// Health check
export const healthApi = {
  check: async (): Promise<{ status: string }> => {
    const response = await api.get<{ status: string }>('/health');
    return response.data;
  },
};

export default api;
