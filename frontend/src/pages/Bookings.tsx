import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Select,
  StatusBadge,
  LoadingSpinner,
  EmptyState,
  Alert,
} from '../components';
import { bookingApi } from '../services/api';
import type { Booking, BookingStatus } from '../types';
import { CYLINDER_LABELS } from '../types';
import { Calendar, Plus, Search, Flame } from 'lucide-react';

const statusOptions = [
  { value: '', label: 'All Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function Bookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  useEffect(() => {
    loadBookings();
  }, [statusFilter]);

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await bookingApi.getAll(
        statusFilter ? (statusFilter as BookingStatus) : undefined
      );
      setBookings(data);
    } catch (err) {
      setError('Failed to load bookings. Please try again.');
      console.error('Load bookings error:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredBookings = bookings.filter(
    (booking) =>
      booking.booking_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.consumer_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.delivery_city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <LoadingSpinner size="lg" message="Loading bookings..." />;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Bookings</h1>
          <p className="text-slate-600">Manage gas cylinder bookings</p>
        </div>
        <Link to="/bookings/new">
          <Button>
            <Plus className="w-4 h-4" />
            New Booking
          </Button>
        </Link>
      </div>

      {error && (
        <Alert type="error" title="Error" message={error} onClose={() => setError(null)} />
      )}

      {/* Filters */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by booking ID, consumer number, or city..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div className="sm:w-48">
              <Select
                options={statusOptions}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={Calendar}
              title={searchTerm || statusFilter ? 'No bookings found' : 'No bookings yet'}
              description={
                searchTerm || statusFilter
                  ? 'Try adjusting your search or filter'
                  : 'Start by creating a new booking'
              }
              actionLabel={!searchTerm && !statusFilter ? 'Create Booking' : undefined}
              onAction={
                !searchTerm && !statusFilter
                  ? () => (window.location.href = '/bookings/new')
                  : undefined
              }
            />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>All Bookings</CardTitle>
            <span className="text-sm text-slate-600">
              {filteredBookings.length} booking{filteredBookings.length !== 1 ? 's' : ''}
            </span>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="text-left py-3 px-6 text-sm font-medium text-slate-600">
                      Booking ID
                    </th>
                    <th className="text-left py-3 px-6 text-sm font-medium text-slate-600">
                      Cylinder
                    </th>
                    <th className="text-left py-3 px-6 text-sm font-medium text-slate-600 hidden md:table-cell">
                      Delivery Location
                    </th>
                    <th className="text-left py-3 px-6 text-sm font-medium text-slate-600 hidden lg:table-cell">
                      Booking Date
                    </th>
                    <th className="text-left py-3 px-6 text-sm font-medium text-slate-600">
                      Amount
                    </th>
                    <th className="text-left py-3 px-6 text-sm font-medium text-slate-600">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking) => (
                    <tr
                      key={booking.booking_id}
                      className="border-b border-slate-100 hover:bg-orange-50/50 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <Link
                          to={`/bookings/${booking.booking_id}`}
                          className="flex items-center gap-3"
                        >
                          <div className="p-2 bg-orange-100 rounded-lg">
                            <Flame className="w-4 h-4 text-orange-600" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 hover:text-orange-600">
                              {booking.booking_id}
                            </p>
                            <p className="text-xs text-slate-500">
                              {booking.consumer_number}
                            </p>
                          </div>
                        </Link>
                      </td>
                      <td className="py-4 px-6">
                        <p className="text-slate-900">
                          {booking.quantity}x {CYLINDER_LABELS[booking.cylinder_type]}
                        </p>
                      </td>
                      <td className="py-4 px-6 hidden md:table-cell">
                        <p className="text-slate-600">
                          {booking.delivery_city}, {booking.delivery_state}
                        </p>
                      </td>
                      <td className="py-4 px-6 hidden lg:table-cell">
                        <p className="text-slate-600">
                          {new Date(booking.booking_date).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="py-4 px-6">
                        <p className="font-medium text-slate-900">
                          Rs. {booking.price.toLocaleString()}
                        </p>
                      </td>
                      <td className="py-4 px-6">
                        <StatusBadge status={booking.status} size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
