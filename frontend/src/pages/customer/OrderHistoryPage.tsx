import { useEffect, useState } from 'react';
import api from '../../services/api';
import socket from '../../sockets/socket';
import Navbar from '../../components/Navbar';
import { getUser } from '../../services/auth';
import { useNavigate } from 'react-router-dom';
import { Badge, EmptyState, StatCard, SectionHeader, Skeleton } from '../../components/ui';

interface Order {
  id: number;
  status: string;
  total_price: number;
  created_at: string;
  predicted_ready_time: number | null;
}

const OrderHistoryPage = () => {
  const user = getUser();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api.get(`/orders/customer/${user.id}`)
      .then(res => setOrders(res.data.orders))
      .finally(() => setLoading(false));

    socket.emit('join_room', 'customer');
    socket.on('order_updated', (updatedOrder: Order) => {
      setOrders(prev => {
        const exists = prev.find(o => o.id === updatedOrder.id);
        if (exists) return prev.map(o => o.id === updatedOrder.id ? updatedOrder : o);
        return [updatedOrder, ...prev];
      });
    });
    return () => { socket.off('order_updated'); };
  }, []);

  const activeOrders = orders.filter(o => o.status !== 'completed');
  const pastOrders = orders.filter(o => o.status === 'completed');
  const totalSpent = pastOrders.reduce((sum, o) => sum + Number(o.total_price), 0);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar title="Order History" accentColor="bg-orange-500" />

      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Back */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-gray-500 hover:text-white text-sm transition mb-6"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to menu
        </button>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          <StatCard label="Total Orders"  value={orders.length}               color="text-orange-400" bg="bg-gray-900 border-gray-800" />
          <StatCard label="Active"        value={activeOrders.length}         color="text-green-400"  bg="bg-gray-900 border-gray-800" />
          <StatCard label="Total Spent"   value={`RM ${totalSpent.toFixed(2)}`} color="text-blue-400" bg="bg-gray-900 border-gray-800" />
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-24" />)}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            title="No orders yet"
            subtitle="Your order history will appear here"
            action={
              <button
                onClick={() => navigate('/')}
                className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-2.5 rounded-xl transition text-sm"
              >
                Browse Menu
              </button>
            }
          />
        ) : (
          <>
            {/* Active Orders */}
            {activeOrders.length > 0 && (
              <>
                <SectionHeader title="Active Orders" count={activeOrders.length} />
                <div className="space-y-3 mb-8">
                  {activeOrders.map(order => (
                    <div key={order.id} className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-bold">Order #{order.id}</span>
                        <Badge status={order.status} />
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <span>{new Date(order.created_at).toLocaleString()}</span>
                        <span className="text-white font-semibold">RM {Number(order.total_price).toFixed(2)}</span>
                      </div>
                      {order.predicted_ready_time && (
                        <p className="text-orange-400 text-xs mt-2">AI estimated: ~{order.predicted_ready_time} min</p>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Past Orders */}
            {pastOrders.length > 0 && (
              <>
                <SectionHeader title="Past Orders" />
                <div className="space-y-3">
                  {pastOrders.map(order => (
                    <div key={order.id} className="bg-gray-900 rounded-2xl p-5 border border-gray-800 opacity-60">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">Order #{order.id}</p>
                          <p className="text-gray-600 text-xs mt-0.5">{new Date(order.created_at).toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">RM {Number(order.total_price).toFixed(2)}</p>
                          <Badge status="completed" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default OrderHistoryPage;