import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Card,
  CardContent,
  Button,
  LoadingSpinner,
  EmptyState,
  Alert,
} from '../components';
import { customerApi } from '../services/api';
import type { Customer } from '../types';
import { Users, Plus, Search, Mail, Phone, MapPin, ArrowRight } from 'lucide-react';

export function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await customerApi.getAll();
      setCustomers(data);
    } catch (err) {
      setError('Failed to load customers. Please try again.');
      console.error('Load customers error:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.consumer_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm)
  );

  if (loading) {
    return <LoadingSpinner size="lg" message="Loading customers..." />;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Customers</h1>
          <p className="text-slate-600">Manage your registered customers</p>
        </div>
        <Link to="/customers/new">
          <Button>
            <Plus className="w-4 h-4" />
            Add Customer
          </Button>
        </Link>
      </div>

      {error && (
        <Alert type="error" title="Error" message={error} onClose={() => setError(null)} />
      )}

      {/* Search */}
      <Card>
        <CardContent className="py-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, email, phone, or consumer number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
        </CardContent>
      </Card>

      {/* Customers List */}
      {filteredCustomers.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={Users}
              title={searchTerm ? 'No customers found' : 'No customers yet'}
              description={
                searchTerm
                  ? 'Try adjusting your search terms'
                  : 'Start by registering a new customer'
              }
              actionLabel={!searchTerm ? 'Add Customer' : undefined}
              onAction={!searchTerm ? () => (window.location.href = '/customers/new') : undefined}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCustomers.map((customer) => (
            <Card key={customer.customer_id} className="hover:shadow-lg transition-shadow">
              <CardContent className="py-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-red-100 rounded-full flex items-center justify-center">
                      <span className="text-lg font-semibold text-orange-600">
                        {customer.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">{customer.name}</h3>
                      <p className="text-sm text-slate-500">{customer.consumer_number}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-center gap-2 text-slate-600">
                    <Mail className="w-4 h-4 text-slate-400" />
                    {customer.email}
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Phone className="w-4 h-4 text-slate-400" />
                    {customer.phone}
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    {customer.city}, {customer.state}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link to={`/customers/${customer.customer_id}`} className="flex-1">
                    <Button variant="secondary" size="sm" className="w-full">
                      View Details
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link to={`/bookings/new?customer=${customer.customer_id}`}>
                    <Button size="sm">Book</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
