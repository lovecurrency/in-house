import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  Button,
  Input,
  Select,
  Alert,
  LoadingSpinner,
} from '../components';
import { bookingApi, customerApi } from '../services/api';
import type { BookingCreate, Customer, CylinderType } from '../types';
import { CYLINDER_PRICES, CYLINDER_LABELS } from '../types';
import { Calendar, ArrowLeft, Flame } from 'lucide-react';
import axios from 'axios';

const cylinderOptions = Object.entries(CYLINDER_LABELS).map(([value, label]) => ({
  value,
  label: `${label} - Rs. ${CYLINDER_PRICES[value as CylinderType].toLocaleString()}`,
}));

export function BookingForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const customerId = searchParams.get('customer');

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loadingCustomer, setLoadingCustomer] = useState(!!customerId);
  const [formData, setFormData] = useState<BookingCreate>({
    customer_id: '',
    consumer_number: '',
    cylinder_type: 'domestic_14.2kg',
    quantity: 1,
    delivery_address: '',
    delivery_city: '',
    delivery_state: '',
    delivery_pincode: '',
    phone: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof BookingCreate, string>>>({});

  useEffect(() => {
    if (customerId) {
      loadCustomer(customerId);
    }
  }, [customerId]);

  const loadCustomer = async (id: string) => {
    try {
      setLoadingCustomer(true);
      const data = await customerApi.getById(id);
      setCustomer(data);
      setFormData((prev) => ({
        ...prev,
        customer_id: data.customer_id,
        consumer_number: data.consumer_number,
        delivery_address: data.address,
        delivery_city: data.city,
        delivery_state: data.state,
        delivery_pincode: data.pincode,
        phone: data.phone,
      }));
    } catch (err) {
      setError('Failed to load customer details');
    } finally {
      setLoadingCustomer(false);
    }
  };

  const calculatePrice = () => {
    return CYLINDER_PRICES[formData.cylinder_type] * formData.quantity;
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof BookingCreate, string>> = {};

    if (!formData.customer_id.trim()) {
      newErrors.customer_id = 'Customer ID is required';
    }

    if (!formData.consumer_number.trim()) {
      newErrors.consumer_number = 'Consumer number is required';
    }

    if (formData.quantity < 1) {
      newErrors.quantity = 'Quantity must be at least 1';
    }

    if (!formData.delivery_address.trim()) {
      newErrors.delivery_address = 'Delivery address is required';
    }

    if (!formData.delivery_city.trim()) {
      newErrors.delivery_city = 'City is required';
    }

    if (!formData.delivery_state.trim()) {
      newErrors.delivery_state = 'State is required';
    }

    if (!formData.delivery_pincode.trim()) {
      newErrors.delivery_pincode = 'Pincode is required';
    } else if (!/^\d{6}$/.test(formData.delivery_pincode)) {
      newErrors.delivery_pincode = 'Pincode must be 6 digits';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone is required';
    } else if (!/^\d{10,15}$/.test(formData.phone)) {
      newErrors.phone = 'Phone must be 10-15 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'quantity' ? parseInt(value) || 1 : value,
    }));
    if (errors[name as keyof BookingCreate]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      setError(null);
      const booking = await bookingApi.create(formData);
      navigate(`/bookings/${booking.booking_id}`, {
        state: { message: 'Booking created successfully!' },
      });
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError('Failed to create booking. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loadingCustomer) {
    return <LoadingSpinner size="lg" message="Loading customer details..." />;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Button variant="secondary" size="sm" className="mb-6" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4" />
        Back
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-orange-100 to-red-100 rounded-lg">
              <Calendar className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <CardTitle>Create New Booking</CardTitle>
              <p className="text-sm text-slate-600 mt-1">
                Book a gas cylinder for delivery
              </p>
            </div>
          </div>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            {error && (
              <Alert
                type="error"
                title="Booking Failed"
                message={error}
                onClose={() => setError(null)}
              />
            )}

            {/* Customer Information */}
            <div>
              <h3 className="text-sm font-medium text-slate-900 mb-4">
                Customer Information
              </h3>
              {customer && (
                <div className="p-4 bg-orange-50 rounded-lg border border-orange-200 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-orange-200 to-red-200 rounded-full flex items-center justify-center">
                      <span className="font-semibold text-orange-700">
                        {customer.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{customer.name}</p>
                      <p className="text-sm text-slate-600">{customer.consumer_number}</p>
                    </div>
                  </div>
                </div>
              )}
              <div className="grid sm:grid-cols-2 gap-4">
                <Input
                  label="Customer ID"
                  name="customer_id"
                  value={formData.customer_id}
                  onChange={handleChange}
                  error={errors.customer_id}
                  placeholder="Enter customer ID"
                  disabled={!!customer}
                />
                <Input
                  label="Consumer Number"
                  name="consumer_number"
                  value={formData.consumer_number}
                  onChange={handleChange}
                  error={errors.consumer_number}
                  placeholder="Enter consumer number"
                  disabled={!!customer}
                />
              </div>
            </div>

            {/* Cylinder Selection */}
            <div>
              <h3 className="text-sm font-medium text-slate-900 mb-4">
                Cylinder Details
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <Select
                  label="Cylinder Type"
                  name="cylinder_type"
                  value={formData.cylinder_type}
                  onChange={handleChange}
                  options={cylinderOptions}
                />
                <Input
                  label="Quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  value={formData.quantity.toString()}
                  onChange={handleChange}
                  error={errors.quantity}
                />
              </div>
              <div className="mt-4 p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Flame className="w-5 h-5 text-orange-600" />
                    <span className="font-medium text-slate-900">Total Price</span>
                  </div>
                  <span className="text-2xl font-bold text-orange-600">
                    Rs. {calculatePrice().toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Delivery Address */}
            <div>
              <h3 className="text-sm font-medium text-slate-900 mb-4">
                Delivery Address
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Input
                    label="Address"
                    name="delivery_address"
                    value={formData.delivery_address}
                    onChange={handleChange}
                    error={errors.delivery_address}
                    placeholder="Enter delivery address"
                  />
                </div>
                <Input
                  label="City"
                  name="delivery_city"
                  value={formData.delivery_city}
                  onChange={handleChange}
                  error={errors.delivery_city}
                  placeholder="Enter city"
                />
                <Input
                  label="State"
                  name="delivery_state"
                  value={formData.delivery_state}
                  onChange={handleChange}
                  error={errors.delivery_state}
                  placeholder="Enter state"
                />
                <Input
                  label="Pincode"
                  name="delivery_pincode"
                  value={formData.delivery_pincode}
                  onChange={handleChange}
                  error={errors.delivery_pincode}
                  placeholder="Enter 6-digit pincode"
                />
                <Input
                  label="Phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  error={errors.phone}
                  placeholder="Enter phone number"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Notes (Optional)
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Any special instructions for delivery..."
              />
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/bookings')}
            >
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              <Calendar className="w-4 h-4" />
              Create Booking
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
