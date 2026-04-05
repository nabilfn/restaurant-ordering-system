import { useEffect, useState } from 'react';
import api from '../../services/api';
import socket from '../../sockets/socket';
import Navbar from '../../components/Navbar';
import { Badge, EmptyState, StatCard, SectionHeader, Skeleton } from '../../components/ui';
import Receipt from '../../components/Receipt';
import OrderItems from '../../components/OrderItems';

interface Order {
  id: number;
  status: string;
  total_price: number;
  created_at: string;
  predicted_ready_time: number | null;
}

const borderColor: Record<string, string> = {
  pending:   'border-yellow-500/40',
  confirmed: 'border-blue-500/40',
  cooking:   'border-purple-500/40',
  ready:     'border-green-500/40',
  completed: 'border-gray-700',
};

const KitchenPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [receiptOrderId, setReceiptOrderId] = useState<number | null>(null);

  useEffect(() => {
    socket.emit('join_room', 'kitchen');
    api.get('/orders').then(res => {
      setOrders(res.data.orders);
      setLoading(false);
    });

    socket.on('new_order', (order: Order) => {
      setOrders(prev => [order, ...prev]);
    });

    socket.on('order_updated', (updatedOrder: Order) => {
      setOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
    });

    return () => {
      socket.off('new_order');
      socket.off('order_updated');
    };
  }, []);

  const updateStatus = async (id: number, status: string) => {
    await api.patch(`/orders/${id}/status`, { status });
  };

  const getElapsed = (created_at: string) => {
    const diff = Math.floor((Date.now() - new Date(created_at).getTime()) / 60000);
    return diff < 1 ? 'Just now' : `${diff}m ago`;
  };

  const activeOrders = orders.filter(o => o.status !== 'completed');
  const completedOrders = orders.filter(o => o.status === 'completed');

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar title="Kitchen" accentColor="bg-green-500" />

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-8">
          <StatCard label="Pending"   value={orders.filter(o => o.status === 'pending').length}   color="text-yellow-400" bg="bg-gray-900 border-gray-800" />
          <StatCard label="Confirmed" value={orders.filter(o => o.status === 'confirmed').length} color="text-blue-400"   bg="bg-gray-900 border-gray-800" />
          <StatCard label="Cooking"   value={orders.filter(o => o.status === 'cooking').length}   color="text-purple-400" bg="bg-gray-900 border-gray-800" />
          <StatCard label="Ready"     value={orders.filter(o => o.status === 'ready').length}     color="text-green-400"  bg="bg-gray-900 border-gray-800" />
        </div>

        {/* Active Orders */}
        <SectionHeader title="Active Orders" count={activeOrders.length} />

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-48" />)}
          </div>
        ) : activeOrders.length === 0 ? (
          <EmptyState title="No active orders" subtitle="New orders will appear here in real-time" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
            {activeOrders.map(order => (
              <div key={order.id} className={`bg-gray-900 rounded-2xl p-5 border-2 ${borderColor[order.status]} transition-all duration-300`}>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-bold text-lg">#{order.id}</span>
                  <Badge status={order.status} />
                </div>

                {/* Order items */}
                <div className="border-b border-gray-800 pb-3 mb-3">
                  <p className="text-xs text-gray-600 uppercase tracking-widest mb-2">Items</p>
                  <OrderItems orderId={order.id} />
                </div>

                <div className="space-y-1.5 mb-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total</span>
                    <span className="font-medium">RM {Number(order.total_price).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Received</span>
                    <span className="text-gray-400">{getElapsed(order.created_at)}</span>
                  </div>
                  {order.predicted_ready_time && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">AI estimate</span>
                      <span className="text-orange-400">~{order.predicted_ready_time} min</span>
                    </div>
                  )}
                </div>

                <div className="border-t border-gray-800 pt-4">
                  {order.status === 'pending' && (
                    <button onClick={() => updateStatus(order.id, 'confirmed')} className="w-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-sm font-semibold py-2.5 rounded-xl transition-all">
                      Confirm Order
                    </button>
                  )}
                  {order.status === 'confirmed' && (
                    <button onClick={() => updateStatus(order.id, 'cooking')} className="w-full bg-purple-600 hover:bg-purple-700 active:scale-95 text-white text-sm font-semibold py-2.5 rounded-xl transition-all">
                      Start Cooking
                    </button>
                  )}
                  {order.status === 'cooking' && (
                    <button onClick={() => updateStatus(order.id, 'ready')} className="w-full bg-green-600 hover:bg-green-700 active:scale-95 text-white text-sm font-semibold py-2.5 rounded-xl transition-all">
                      Mark as Ready
                    </button>
                  )}
                  {order.status === 'ready' && (
                    <div className="text-center text-green-400 text-sm font-semibold py-2">
                      Ready for collection
                    </div>
                  )}
                  <button
                    onClick={() => setReceiptOrderId(order.id)}
                    className="w-full mt-2 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white text-xs font-medium py-2 rounded-xl border border-gray-700 transition"
                  >
                    View Receipt
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Completed */}
        {completedOrders.length > 0 && (
          <>
            <SectionHeader title="Completed" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 opacity-40">
              {completedOrders.map(order => (
                <div key={order.id} className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-400">#{order.id}</span>
                    <Badge status="completed" />
                  </div>
                  <p className="text-gray-600 text-sm mt-2">RM {Number(order.total_price).toFixed(2)}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      {receiptOrderId && (
  <Receipt
    orderId={receiptOrderId}
    onClose={() => setReceiptOrderId(null)}
    editable={false}
  />
)}
    </div>
  );
};

export default KitchenPage;