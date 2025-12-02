import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  StatusBadge,
  LoadingSpinner,
  EmptyState,
  Alert,
} from '../components';
import { customerApi, bookingApi } from '../services/api';
import type { Customer, Booking } from '../types';
import {
  Mail,
  Phone,
  MapPin,
  Calendar,
  ArrowLeft,
  Plus,
  Flame,
} from 'lucide-react';

export function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(
    location.state?.message || null
  );

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const customerData = await customerApi.getById(id!);
      setCustomer(customerData);
      const bookingsData = await bookingApi.getByCustomerId(id!);
      setBookings(bookingsData);
    } catch (err) {
      setError('Failed to load customer details. The customer may not exist.');
      console.error('Load customer error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" message="Loading customer details..." />;
  }

  if (error || !customer) {
    return (
      <div className="max-w-lg mx-auto mt-8">
        <Alert type="error" title="Error" message={error || 'Customer not found'} />
        <div className="mt-4 text-center">
          <Button onClick={() => navigate('/customers')}>Back to Customers</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="secondary" size="sm" onClick={() => navigate('/customers')}>
        <ArrowLeft className="w-4 h-4" />
        Back to Customers
      </Button>

      {successMessage && (
        <Alert
          type="success"
          title="Success"
          message={successMessage}
          onClose={() => setSuccessMessage(null)}
        />
      )}

      {/* Customer Info Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-100 to-red-100 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-orange-600">
                {customer.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <CardTitle className="text-xl">{customer.name}</CardTitle>
              <p className="text-slate-600">{customer.consumer_number}</p>
            </div>
          </div>
          <Link to={`/bookings/new?customer=${customer.customer_id}`}>
            <Button>
              <Plus className="w-4 h-4" />
              New Booking
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-medium text-slate-900">Contact Information</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-slate-600">
                  <Mail className="w-5 h-5 text-slate-400" />
                  <span>{customer.email}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <Phone className="w-5 h-5 text-slate-400" />
                  <span>{customer.phone}</span>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <h3 className="font-medium text-slate-900">Address</h3>
              <div className="flex items-start gap-3 text-slate-600">
                <MapPin className="w-5 h-5 text-slate-400 mt-0.5" />
                <div>
                  <p>{customer.address}</p>
                  <p>
                    {customer.city}, {customer.state} - {customer.pincode}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-slate-200">
            <div className="flex flex-wrap gap-6 text-sm text-slate-600">
              <div>
                <span className="font-medium text-slate-900">Customer ID:</span>{' '}
                {customer.customer_id}
              </div>
              <div>
                <span className="font-medium text-slate-900">Registered:</span>{' '}
                {new Date(customer.created_at).toLocaleDateString()}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bookings */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Booking History</CardTitle>
          <span className="text-sm text-slate-600">{bookings.length} bookings</span>
        </CardHeader>
        <CardContent>
          {bookings.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No bookings yet"
              description="This customer hasn't made any bookings"
              actionLabel="Create Booking"
              onAction={() =>
                navigate(`/bookings/new?customer=${customer.customer_id}`)
              }
            />
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <Link
                  key={booking.booking_id}
                  to={`/bookings/${booking.booking_id}`}
                  className="flex items-center justify-between p-4 rounded-lg border border-slate-200 hover:border-orange-200 hover:bg-orange-50/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-orange-100 rounded-lg">
                      <Flame className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{booking.booking_id}</p>
                      <p className="text-sm text-slate-600">
                        {booking.quantity}x {booking.cylinder_type.replace('_', ' ')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right hidden sm:block">
                      <p className="font-medium text-slate-900">
                        Rs. {booking.price.toLocaleString()}
                      </p>
                      <p className="text-sm text-slate-500">
                        {new Date(booking.booking_date).toLocaleDateString()}
                      </p>
                    </div>
                    <StatusBadge status={booking.status} size="sm" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
