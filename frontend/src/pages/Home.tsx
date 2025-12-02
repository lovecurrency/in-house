import { Link } from 'react-router-dom';
import { Card, CardContent, Button } from '../components';
import {
  Flame,
  UserPlus,
  Calendar,
  Truck,
  Shield,
  Clock,
  CreditCard,
  ArrowRight,
} from 'lucide-react';

const features = [
  {
    icon: Clock,
    title: 'Quick Booking',
    description: 'Book your gas cylinder in just a few clicks. Fast and hassle-free.',
  },
  {
    icon: Truck,
    title: 'Home Delivery',
    description: 'Get your cylinder delivered right to your doorstep within 4 days.',
  },
  {
    icon: Shield,
    title: 'Safe & Secure',
    description: 'Your data is protected with industry-standard security measures.',
  },
  {
    icon: CreditCard,
    title: 'Easy Payments',
    description: 'Multiple payment options available for your convenience.',
  },
];

const cylinderTypes = [
  {
    name: 'Domestic 14.2 KG',
    price: 1103,
    popular: true,
    description: 'Standard household cylinder',
  },
  {
    name: 'Domestic 5 KG',
    price: 703,
    popular: false,
    description: 'Compact cylinder for small families',
  },
  {
    name: 'Commercial 19 KG',
    price: 2355,
    popular: false,
    description: 'For commercial establishments',
  },
];

export function Home() {
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center py-12">
        <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
          <Flame className="w-4 h-4" />
          HP Gas Cylinder Booking
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
          Book Your Gas Cylinder
          <span className="block bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
            Online with Ease
          </span>
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-8">
          Experience the convenience of booking your HP Gas cylinder from the comfort
          of your home. Quick, reliable, and hassle-free delivery guaranteed.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/bookings/new">
            <Button size="lg">
              <Calendar className="w-5 h-5" />
              Book Now
            </Button>
          </Link>
          <Link to="/customers/new">
            <Button variant="outline" size="lg">
              <UserPlus className="w-5 h-5" />
              Register
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section>
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4">
            Why Choose Us?
          </h2>
          <p className="text-slate-600 max-w-xl mx-auto">
            We make gas cylinder booking simple, fast, and reliable
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="py-8">
                  <div className="w-14 h-14 bg-gradient-to-br from-orange-100 to-red-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-7 h-7 text-orange-600" />
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-slate-600">{feature.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Pricing Section */}
      <section>
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4">
            Cylinder Types & Prices
          </h2>
          <p className="text-slate-600 max-w-xl mx-auto">
            Choose the cylinder that suits your needs
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {cylinderTypes.map((cylinder) => (
            <Card
              key={cylinder.name}
              className={`relative hover:shadow-lg transition-shadow ${
                cylinder.popular ? 'ring-2 ring-orange-500' : ''
              }`}
            >
              {cylinder.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-medium px-3 py-1 rounded-full">
                    Most Popular
                  </span>
                </div>
              )}
              <CardContent className="py-8 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-100 to-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Flame className="w-8 h-8 text-orange-600" />
                </div>
                <h3 className="font-semibold text-lg text-slate-900 mb-2">
                  {cylinder.name}
                </h3>
                <p className="text-sm text-slate-600 mb-4">{cylinder.description}</p>
                <div className="text-3xl font-bold text-slate-900 mb-6">
                  Rs. {cylinder.price.toLocaleString()}
                </div>
                <Link to="/bookings/new">
                  <Button variant={cylinder.popular ? 'primary' : 'secondary'} className="w-full">
                    Book Now
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-8 md:p-12 text-center text-white">
        <h2 className="text-2xl md:text-3xl font-bold mb-4">
          Ready to Book Your Cylinder?
        </h2>
        <p className="text-orange-100 max-w-xl mx-auto mb-8">
          Join thousands of satisfied customers who trust HP Gas for their cooking needs.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/customers/new">
            <Button variant="secondary" size="lg" className="bg-white text-orange-600 hover:bg-orange-50">
              <UserPlus className="w-5 h-5" />
              Register Now
            </Button>
          </Link>
          <Link to="/dashboard">
            <Button variant="outline" size="lg" className="border-white text-white hover:bg-white/10">
              View Dashboard
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
