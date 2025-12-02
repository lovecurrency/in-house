import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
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
import { bookingApi, customerApi } from '../services/api';
import type { Booking, Customer } from '../types';
import {
  Users,
  Calendar,
  TrendingUp,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  ArrowRight,
  Plus,
  Flame,
} from 'lucide-react';

export function Dashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [bookingsData, customersData] = await Promise.all([
        bookingApi.getAll(),
        customerApi.getAll(),
      ]);
      setBookings(bookingsData);
      setCustomers(customersData);
    } catch (err) {
      setError('Failed to load dashboard data. Please try again.');
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" message="Loading dashboard..." />;
  }

  if (error) {
    return (
      <div className="max-w-lg mx-auto mt-8">
        <Alert type="error" title="Error" message={error} />
        <div className="mt-4 text-center">
          <Button onClick={loadData}>Try Again</Button>
        </div>
      </div>
    );
  }

  const stats = {
    totalBookings: bookings.length,
    totalCustomers: customers.length,
    pendingBookings: bookings.filter((b) => b.status === 'pending').length,
    confirmedBookings: bookings.filter((b) => b.status === 'confirmed').length,
    deliveredBookings: bookings.filter((b) => b.status === 'delivered').length,
    cancelledBookings: bookings.filter((b) => b.status === 'cancelled').length,
    totalRevenue: bookings
      .filter((b) => b.status !== 'cancelled')
      .reduce((sum, b) => sum + b.price, 0),
  };

  const recentBookings = [...bookings]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  const statCards = [
    {
      label: 'Total Customers',
      value: stats.totalCustomers,
      icon: Users,
      color: 'from-blue-500 to-blue-600',
    },
    {
      label: 'Total Bookings',
      value: stats.totalBookings,
      icon: Calendar,
      color: 'from-purple-500 to-purple-600',
    },
    {
      label: 'Total Revenue',
      value: `Rs. ${stats.totalRevenue.toLocaleString()}`,
      icon: TrendingUp,
      color: 'from-green-500 to-green-600',
    },
    {
      label: 'Pending',
      value: stats.pendingBookings,
      icon: Clock,
      color: 'from-yellow-500 to-yellow-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600">Overview of your gas booking system</p>
        </div>
        <div className="flex gap-3">
          <Link to="/customers/new">
            <Button variant="outline" size="sm">
              <Plus className="w-4 h-4" />
              New Customer
            </Button>
          </Link>
          <Link to="/bookings/new">
            <Button size="sm">
              <Plus className="w-4 h-4" />
              New Booking
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="overflow-hidden">
              <CardContent className="py-5">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color}`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">{stat.label}</p>
                    <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Status Summary and Recent Bookings */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Status Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Booking Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Clock className="w-5 h-5 text-yellow-600" />
                </div>
                <span className="text-slate-700">Pending</span>
              </div>
              <span className="font-semibold text-slate-900">{stats.pendingBookings}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-slate-700">Confirmed</span>
              </div>
              <span className="font-semibold text-slate-900">{stats.confirmedBookings}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Truck className="w-5 h-5 text-green-600" />
                </div>
                <span className="text-slate-700">Delivered</span>
              </div>
              <span className="font-semibold text-slate-900">{stats.deliveredBookings}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <XCircle className="w-5 h-5 text-red-600" />
                </div>
                <span className="text-slate-700">Cancelled</span>
              </div>
              <span className="font-semibold text-slate-900">{stats.cancelledBookings}</span>
            </div>
          </CardContent>
        </Card>

        {/* Recent Bookings */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Bookings</CardTitle>
            <Link to="/bookings">
              <Button variant="secondary" size="sm">
                View All
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentBookings.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No bookings yet"
                description="Start by creating a new booking"
                actionLabel="Create Booking"
                onAction={() => window.location.href = '/bookings/new'}
              />
            ) : (
              <div className="space-y-4">
                {recentBookings.map((booking) => (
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
                        <p className="font-medium text-slate-900">
                          {booking.booking_id}
                        </p>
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
    </div>
  );
}
