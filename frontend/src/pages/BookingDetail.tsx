import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  Button,
  Select,
  StatusBadge,
  LoadingSpinner,
  Alert,
  Modal,
} from '../components';
import { bookingApi } from '../services/api';
import type { Booking, BookingStatus } from '../types';
import { CYLINDER_LABELS } from '../types';
import {
  Flame,
  ArrowLeft,
  MapPin,
  Phone,
  Calendar,
  Truck,
  XCircle,
  CheckCircle,
  User,
} from 'lucide-react';
import axios from 'axios';

const statusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'delivered', label: 'Delivered' },
];

export function BookingDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(
    location.state?.message || null
  );
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [newStatus, setNewStatus] = useState<BookingStatus | ''>('');

  useEffect(() => {
    if (id) {
      loadBooking();
    }
  }, [id]);

  const loadBooking = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await bookingApi.getById(id!);
      setBooking(data);
      setNewStatus(data.status);
    } catch (err) {
      setError('Failed to load booking details. The booking may not exist.');
      console.error('Load booking error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!booking || !newStatus || newStatus === booking.status) return;

    try {
      setUpdating(true);
      setError(null);
      const updated = await bookingApi.update(booking.booking_id, {
        status: newStatus,
      });
      setBooking(updated);
      setSuccessMessage('Booking status updated successfully!');
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError('Failed to update booking status');
      }
    } finally {
      setUpdating(false);
    }
  };

  const handleCancel = async () => {
    if (!booking) return;

    try {
      setUpdating(true);
      setError(null);
      const updated = await bookingApi.cancel(booking.booking_id);
      setBooking(updated);
      setShowCancelModal(false);
      setSuccessMessage('Booking cancelled successfully!');
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError('Failed to cancel booking');
      }
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" message="Loading booking details..." />;
  }

  if (error && !booking) {
    return (
      <div className="max-w-lg mx-auto mt-8">
        <Alert type="error" title="Error" message={error} />
        <div className="mt-4 text-center">
          <Button onClick={() => navigate('/bookings')}>Back to Bookings</Button>
        </div>
      </div>
    );
  }

  if (!booking) return null;

  const canUpdateStatus = booking.status !== 'cancelled' && booking.status !== 'delivered';
  const canCancel = booking.status !== 'cancelled' && booking.status !== 'delivered';

  return (
    <div className="space-y-6">
      <Button variant="secondary" size="sm" onClick={() => navigate('/bookings')}>
        <ArrowLeft className="w-4 h-4" />
        Back to Bookings
      </Button>

      {successMessage && (
        <Alert
          type="success"
          title="Success"
          message={successMessage}
          onClose={() => setSuccessMessage(null)}
        />
      )}

      {error && (
        <Alert type="error" title="Error" message={error} onClose={() => setError(null)} />
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Booking Info */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-orange-100 to-red-100 rounded-xl">
                <Flame className="w-8 h-8 text-orange-600" />
              </div>
              <div>
                <CardTitle className="text-xl">{booking.booking_id}</CardTitle>
                <p className="text-slate-600">
                  Booked on {new Date(booking.booking_date).toLocaleDateString()}
                </p>
              </div>
            </div>
            <StatusBadge status={booking.status} />
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Cylinder Details */}
            <div>
              <h3 className="font-medium text-slate-900 mb-3">Cylinder Details</h3>
              <div className="grid sm:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-lg">
                <div>
                  <p className="text-sm text-slate-600">Type</p>
                  <p className="font-medium text-slate-900">
                    {CYLINDER_LABELS[booking.cylinder_type]}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Quantity</p>
                  <p className="font-medium text-slate-900">{booking.quantity}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Total Price</p>
                  <p className="text-xl font-bold text-orange-600">
                    Rs. {booking.price.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Delivery Details */}
            <div>
              <h3 className="font-medium text-slate-900 mb-3">Delivery Details</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-slate-400 mt-0.5" />
                  <div>
                    <p className="text-slate-900">{booking.delivery_address}</p>
                    <p className="text-slate-600">
                      {booking.delivery_city}, {booking.delivery_state} -{' '}
                      {booking.delivery_pincode}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-slate-400" />
                  <span className="text-slate-900">{booking.phone}</span>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div>
              <h3 className="font-medium text-slate-900 mb-3">Timeline</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <Calendar className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-600">Booking Date</p>
                    <p className="font-medium text-slate-900">
                      {new Date(booking.booking_date).toLocaleDateString('en-IN', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <Truck className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-600">Expected Delivery</p>
                    <p className="font-medium text-slate-900">
                      {new Date(booking.expected_delivery_date).toLocaleDateString(
                        'en-IN',
                        {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        }
                      )}
                    </p>
                  </div>
                </div>
                {booking.delivered_date && (
                  <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <div>
                      <p className="text-sm text-green-600">Delivered On</p>
                      <p className="font-medium text-green-700">
                        {new Date(booking.delivered_date).toLocaleDateString('en-IN', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Notes */}
            {booking.notes && (
              <div>
                <h3 className="font-medium text-slate-900 mb-2">Notes</h3>
                <p className="text-slate-600 p-3 bg-slate-50 rounded-lg">
                  {booking.notes}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Customer Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-100 to-red-100 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Customer ID</p>
                  <Link
                    to={`/customers/${booking.customer_id}`}
                    className="font-medium text-orange-600 hover:text-orange-700"
                  >
                    {booking.customer_id}
                  </Link>
                </div>
              </div>
              <div className="text-sm">
                <p className="text-slate-600">Consumer Number</p>
                <p className="font-medium text-slate-900">{booking.consumer_number}</p>
              </div>
            </CardContent>
          </Card>

          {/* Update Status */}
          {canUpdateStatus && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Update Status</CardTitle>
              </CardHeader>
              <CardContent>
                <Select
                  options={statusOptions}
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as BookingStatus)}
                />
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  onClick={handleStatusUpdate}
                  loading={updating}
                  disabled={newStatus === booking.status}
                >
                  Update Status
                </Button>
              </CardFooter>
            </Card>
          )}

          {/* Cancel Booking */}
          {canCancel && (
            <Card className="border-red-200">
              <CardHeader>
                <CardTitle className="text-base text-red-600">Danger Zone</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 mb-4">
                  Cancelling this booking cannot be undone.
                </p>
                <Button
                  variant="danger"
                  className="w-full"
                  onClick={() => setShowCancelModal(true)}
                >
                  <XCircle className="w-4 h-4" />
                  Cancel Booking
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        title="Cancel Booking"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-slate-600">
            Are you sure you want to cancel this booking? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowCancelModal(false)}>
              Keep Booking
            </Button>
            <Button variant="danger" onClick={handleCancel} loading={updating}>
              Yes, Cancel Booking
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
