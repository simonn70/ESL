'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Package, Truck, Clock, ArrowRight } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import ShopHeader from '@/components/shop/ShopHeader';
import ShopFooter from '@/components/shop/ShopFooter';

interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface Order {
  _id: string;
  orderNumber: string;
  status: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
  };
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  payment: {
    method: string;
    status: string;
    reference?: string;
  };
  paymentMethod?: string;
  paymentStatus?: string;
  shippingMethod: string;
  trackingNumber?: string;
  createdAt: string;
  estimatedDelivery: string;
}

export default function OrderConfirmationPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const orderNumber = params.orderNumber as string;

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await fetch(`/api/orders/${orderNumber}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch order');
        }

        setOrder(data.order);
      } catch (error: any) {
        console.error('Error fetching order:', error);
        setError(error.message || 'Failed to load order details');
      } finally {
        setLoading(false);
      }
    };

    if (orderNumber) {
      fetchOrder();
    }
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <ShopHeader />
        <div className="container-custom py-24 text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading order details...</p>
        </div>
        <ShopFooter />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-background">
        <ShopHeader />
        <div className="container-custom py-24 text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h1 className="font-playfair text-4xl mb-4">Order Not Found</h1>
          <p className="text-muted-foreground mb-8">
            {error || 'We couldn\'t find the order you\'re looking for.'}
          </p>
          <button 
            onClick={() => router.push('/shop')}
            className="btn-primary"
          >
            Continue Shopping
          </button>
        </div>
        <ShopFooter />
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
      case 'paid':
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      case 'processing':
        return <Package className="w-6 h-6 text-blue-600" />;
      case 'shipped':
        return <Truck className="w-6 h-6 text-orange-600" />;
      case 'pending':
      default:
        return <Clock className="w-6 h-6 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
      case 'paid':
        return 'text-green-600 bg-green-50';
      case 'processing':
        return 'text-blue-600 bg-blue-50';
      case 'shipped':
        return 'text-orange-600 bg-orange-50';
      case 'pending':
      default:
        return 'text-yellow-600 bg-yellow-50';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <ShopHeader />

      <div className="container-custom py-12">
        <div className="max-w-4xl mx-auto">
          {/* Success Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="font-playfair text-4xl mb-4">Order Confirmed!</h1>
            <p className="text-muted-foreground mb-2">
              Thank you for your purchase, {order.customer.name}!
            </p>
            <p className="text-sm text-muted-foreground">
              Order #{order.orderNumber} • Placed on {new Date(order.createdAt).toLocaleDateString()}
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Order Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Order Status */}
              <div className="bg-white rounded-lg border border-border p-6">
                <div className="flex items-center gap-3 mb-4">
                  {getStatusIcon(order.status)}
                  <div>
                    <h2 className="font-semibold text-lg">Order Status</h2>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Estimated delivery: {new Date(order.estimatedDelivery).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>

              {/* Order Items */}
              <div className="bg-white rounded-lg border border-border p-6">
                <h2 className="font-semibold text-lg mb-4">Order Items</h2>
                <div className="space-y-4">
                  {order.items.map((item, index) => (
                    <div key={index} className="flex gap-4 pb-4 border-b border-border last:border-b-0 last:pb-0">
                      <div className="w-16 h-16 bg-cream rounded-lg flex-shrink-0 overflow-hidden">
                        {item.image && (
                          <img 
                            src={item.image} 
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">{item.name}</h3>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-sm text-muted-foreground">Quantity: {item.quantity}</span>
                          <span className="font-medium">GH₵{(item.price * item.quantity).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shipping Address */}
              <div className="bg-white rounded-lg border border-border p-6">
                <h2 className="font-semibold text-lg mb-4">Shipping Address</h2>
                <div className="text-sm space-y-1">
                  <p className="font-medium">{order.customer.name}</p>
                  <p>{order.customer.address.street}</p>
                  <p>{order.customer.address.city}, {order.customer.address.state} {order.customer.address.zipCode}</p>
                  <p>{order.customer.address.country}</p>
                  <p className="mt-3 text-muted-foreground">Phone: {order.customer.phone}</p>
                  <p className="text-muted-foreground">Email: {order.customer.email}</p>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:sticky lg:top-6 lg:h-fit">
              <div className="bg-white rounded-lg border border-border p-6">
                <h2 className="font-semibold text-lg mb-4">Order Summary</h2>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>GH₵{order.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Shipping ({order.shippingMethod})</span>
                    <span>Paid by client</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax</span>
                    <span>GH₵{order.tax.toLocaleString()}</span>
                  </div>
                  <div className="border-t border-border pt-2">
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span>GH₵{order.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Payment Info */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <h3 className="font-medium text-sm mb-2">Payment Information</h3>
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between">
                      <span>Method:</span>
                      <span className="capitalize">{order.paymentMethod || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className={`capitalize ${order.paymentStatus === 'paid' ? 'text-green-600' : 'text-yellow-600'}`}>
                        {order.paymentStatus || 'pending'}
                      </span>
                    </div>
                    {order.trackingNumber && (
                      <div className="flex justify-between">
                        <span>Tracking:</span>
                        <span className="text-xs">{order.trackingNumber}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button 
                    onClick={() => router.push('/shop')}
                    className="w-full btn-primary flex items-center justify-center gap-2"
                  >
                    Continue Shopping
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => window.print()}
                    className="w-full border border-border py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                  >
                    Print Order
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ShopFooter />
    </div>
  );
}
