import { useEffect, useState } from 'react';
import api from '../../services/api';
import socket from '../../sockets/socket';
import Navbar from '../../components/Navbar';
import { getUser } from '../../services/auth';
import { useNavigate } from 'react-router-dom';
import { Skeleton, Badge } from '../../components/ui';

interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: string;
  is_available: boolean;
  prep_time_estimate: number;
}

interface CartItem {
  item: MenuItem;
  quantity: number;
}

interface Order {
  id: number;
  status: string;
  total_price: number;
  predicted_ready_time: number | null;
}

const statusSteps = ['pending', 'confirmed', 'cooking', 'ready', 'completed'];

const statusColors: Record<string, string> = {
  pending:   'bg-yellow-500',
  confirmed: 'bg-blue-500',
  cooking:   'bg-purple-500',
  ready:     'bg-green-500',
  completed: 'bg-gray-500',
};

const CustomerPage = () => {
  const user = getUser();
  const navigate = useNavigate();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [showPointsPrompt, setShowPointsPrompt] = useState(false);
  const [pointsEarned, setPointsEarned] = useState(0);
  const [userPoints, setUserPoints] = useState(0);
  const [usePoints, setUsePoints] = useState(false);

  useEffect(() => {
    api.get('/menu').then(res => {
      setMenuItems(res.data.items.filter((i: MenuItem) => i.is_available));
      setMenuLoading(false);
    });

    socket.emit('join_room', 'customer');
    socket.on('order_updated', (updatedOrder: Order) => {
      setOrder(prev => prev?.id === updatedOrder.id ? updatedOrder : prev);
    });

    // Fetch user points if logged in
    if (user) {
      api.get(`/points/${user.id}`).then(res => {
        setUserPoints(res.data.points);
      });
    }
    return () => { socket.off('order_updated'); };
  }, []);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(c => c.item.id === item.id);
      if (existing) return prev.map(c => c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId: number) => {
    setCart(prev => {
      const existing = prev.find(c => c.item.id === itemId);
      if (existing && existing.quantity > 1) return prev.map(c => c.item.id === itemId ? { ...c, quantity: c.quantity - 1 } : c);
      return prev.filter(c => c.item.id !== itemId);
    });
  };

  const getQuantity = (itemId: number) => cart.find(c => c.item.id === itemId)?.quantity || 0;
  const totalItems = cart.reduce((sum, c) => sum + c.quantity, 0);
  const totalPrice = cart.reduce((sum, c) => sum + Number(c.item.price) * c.quantity, 0);

  const placeOrder = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    try {
      const items = cart.map(c => ({
        menu_item_id: c.item.id,
        quantity: c.quantity,
        price: Number(c.item.price) * c.quantity
      }));

      const res = await api.post('/orders', {
        customer_id: user?.id || null,
        total_price: finalPrice,
        items
      });
      const newOrder = res.data.order;
      setOrder(newOrder);
      setCart([]);
      setShowCart(false);
      setUsePoints(false);

      if (user) {
        // Redeem points first if used
        if (usePoints && userPoints > 0) {
          const pointsToRedeem = Math.min(userPoints, Math.floor(totalPrice * 100));
          await api.post('/points/redeem', {
            user_id: user.id,
            order_id: newOrder.id,
            points_to_redeem: pointsToRedeem
          });
          setUserPoints(prev => prev - pointsToRedeem);
        }

        // Earn points
        const pointsRes = await api.post('/points/earn', {
          user_id: user.id,
          order_id: newOrder.id,
          total_price: finalPrice
        });
        setPointsEarned(pointsRes.data.points_earned);
        setUserPoints(pointsRes.data.total_points);
        setShowPointsPrompt(true);
      } else {
        setShowPointsPrompt(true);
      }
    } catch (err) {
      console.error('Failed to place order', err);
    }
    setLoading(false);
  };

  const categories = [...new Set(menuItems.map(i => i.category))];
  const currentStep = order ? statusSteps.indexOf(order.status) : -1;
  const pointsDiscount = usePoints ? Math.min(userPoints * 0.01, totalPrice) : 0;
  const finalPrice = Math.max(0, totalPrice - pointsDiscount);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar title="Menu" accentColor="bg-orange-500" />

      <div className="max-w-3xl mx-auto px-4 py-8 pb-32">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold text-white">
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user ? user.name?.split(' ')[0] : 'there'}
            </h2>
            <p className="text-gray-600 text-sm mt-0.5">What would you like to order?</p>
          </div>
          <div className="flex items-center gap-2">
            {user && (
              <button
                onClick={() => navigate('/points')}
                className="text-xs font-medium text-orange-400 hover:text-orange-300 bg-orange-500/10 hover:bg-orange-500/20 px-4 py-2 rounded-xl border border-orange-500/20 transition"
              >
                {userPoints} pts
              </button>
            )}
            <button
              onClick={() => navigate('/orders')}
              className="text-xs font-medium text-gray-500 hover:text-white bg-gray-900 hover:bg-gray-800 px-4 py-2 rounded-xl border border-gray-800 transition"
            >
              Order History
            </button>
          </div>
        </div>

        {/* Menu */}
        {menuLoading ? (
          <div className="space-y-6">
            {[1, 2].map(c => (
              <div key={c}>
                <Skeleton className="h-3 w-20 mb-4" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[1, 2].map(i => <Skeleton key={i} className="h-28" />)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          categories.map(cat => (
            <div key={cat} className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{cat}</p>
                <div className="flex-1 h-px bg-gray-800" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {menuItems.filter(i => i.category === cat).map(item => {
                  const qty = getQuantity(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl p-5 border-2 transition-all duration-200 ${qty > 0 ? 'border-orange-500/60 bg-orange-500/5' : 'border-gray-800 bg-gray-900 hover:border-gray-700'}`}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-semibold text-white">{item.name}</h3>
                          <p className="text-gray-600 text-xs mt-0.5">{item.prep_time_estimate} min prep</p>
                        </div>
                        <p className="text-orange-400 font-bold text-sm">RM {Number(item.price).toFixed(2)}</p>
                      </div>
                      {qty === 0 ? (
                        <button
                          onClick={() => addToCart(item)}
                          className="w-full bg-gray-800 hover:bg-orange-500 hover:text-white text-gray-400 text-sm font-semibold py-2 rounded-xl transition-all duration-200 border border-gray-700 hover:border-orange-500"
                        >
                          Add to order
                        </button>
                      ) : (
                        <div className="flex items-center justify-between bg-gray-800 rounded-xl px-2 py-1">
                          <button onClick={() => removeFromCart(item.id)} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white font-bold transition rounded-lg hover:bg-gray-700">−</button>
                          <span className="text-white font-bold text-sm">{qty}</span>
                          <button onClick={() => addToCart(item)} className="w-8 h-8 flex items-center justify-center bg-orange-500 hover:bg-orange-600 text-white font-bold transition rounded-lg">+</button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}

        {/* Order Status */}
        {order && (
          <div className="mt-4 bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-gray-600 text-xs uppercase tracking-widest mb-1">Active Order</p>
                <h2 className="font-bold text-lg">#{order.id}</h2>
              </div>
              <Badge status={order.status} />
            </div>

            {/* Progress */}
            <div className="flex gap-1 mb-5">
              {statusSteps.map((step, i) => (
                <div
                  key={step}
                  className={`flex-1 h-1 rounded-full transition-all duration-500 ${i <= currentStep ? statusColors[order.status] : 'bg-gray-800'}`}
                />
              ))}
            </div>

            <div className="flex items-center justify-between text-sm border-t border-gray-800 pt-4">
              <span className="text-gray-500">Total</span>
              <span className="font-bold">RM {Number(order.total_price).toFixed(2)}</span>
            </div>
            {order.predicted_ready_time && (
              <div className="flex items-center justify-between text-sm mt-2">
                <span className="text-gray-500">AI estimated time</span>
                <span className="text-orange-400 font-semibold">~{order.predicted_ready_time} min</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Points prompt */}
      {showPointsPrompt && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowPointsPrompt(false)} />
          <div className="relative w-full max-w-md bg-gray-900 rounded-t-3xl p-6 border-t border-gray-800 shadow-2xl">
            {user ? (
              // Logged in — show points earned
              <>
                <div className="text-center mb-6">
                  <div className="w-14 h-14 bg-orange-500/20 border border-orange-500/30 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <svg className="w-7 h-7 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-white">Order Placed!</h2>
                  <p className="text-gray-500 text-sm mt-1">You earned</p>
                  <p className="text-4xl font-bold text-orange-400 mt-1">{pointsEarned} pts</p>
                  <p className="text-gray-600 text-xs mt-1">from this order</p>
                </div>
                <button
                  onClick={() => setShowPointsPrompt(false)}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition text-sm"
                >
                  Continue
                </button>
              </>
            ) : (
              // Guest — prompt to login
              <>
                <div className="text-center mb-6">
                  <div className="w-14 h-14 bg-blue-500/20 border border-blue-500/30 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <svg className="w-7 h-7 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-white">Order Placed!</h2>
                  <p className="text-gray-400 text-sm mt-2">Sign in to earn points and get discounts on future orders</p>
                  <p className="text-orange-400 text-sm font-semibold mt-1">You could earn ~{Math.floor(totalPrice)} pts for this order</p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => window.location.href = '/login'}
                    className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition text-sm"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => setShowPointsPrompt(false)}
                    className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white font-semibold py-3 rounded-xl border border-gray-700 transition text-sm"
                  >
                    Skip
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Floating cart button */}
      {totalItems > 0 && !showCart && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-sm px-4 z-50">
          <button
            onClick={() => setShowCart(true)}
            className="w-full bg-orange-500 hover:bg-orange-600 rounded-2xl p-4 flex items-center justify-between shadow-2xl shadow-orange-500/25 transition-all"
          >
            <div className="flex items-center gap-3">
              <span className="bg-white/20 text-white font-bold text-xs w-6 h-6 rounded-lg flex items-center justify-center">{totalItems}</span>
              <span className="text-white font-semibold text-sm">View Order</span>
            </div>
            <span className="text-white font-bold text-sm">RM {totalPrice.toFixed(2)}</span>
          </button>
        </div>
      )}

      {/* Cart drawer */}
      {showCart && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowCart(false)} />
          <div className="relative w-full max-w-md bg-gray-900 rounded-t-3xl p-6 border-t border-gray-800">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bold text-lg">Your Order</h2>
              <button onClick={() => setShowCart(false)} className="text-gray-600 hover:text-white transition text-sm">Close</button>
            </div>

            <div className="space-y-2 mb-6 max-h-56 overflow-y-auto">
              {cart.map(c => (
                <div key={c.item.id} className="flex items-center justify-between bg-gray-800 rounded-xl px-4 py-3">
                  <div>
                    <p className="font-medium text-sm">{c.item.name}</p>
                    <p className="text-gray-500 text-xs">RM {Number(c.item.price).toFixed(2)} each</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => removeFromCart(c.item.id)} className="w-7 h-7 bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center justify-center text-white font-bold text-sm transition">−</button>
                    <span className="text-white font-bold text-sm w-4 text-center">{c.quantity}</span>
                    <button onClick={() => addToCart(c.item)} className="w-7 h-7 bg-orange-500 hover:bg-orange-600 rounded-lg flex items-center justify-center text-white font-bold text-sm transition">+</button>
                  </div>
                </div>
              ))}
            </div>

            {/* Points redemption */}
            {user && userPoints > 0 && (
              <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-3 mb-3">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-sm font-semibold text-orange-400">Use Points</p>
                    <p className="text-xs text-gray-500">You have {userPoints} pts — RM {(userPoints * 0.01).toFixed(2)} discount</p>
                  </div>
                  <button
                    onClick={() => setUsePoints(!usePoints)}
                    className={`w-11 h-6 rounded-full transition-all duration-200 ${usePoints ? 'bg-orange-500' : 'bg-gray-700'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full transition-all duration-200 mx-1 ${usePoints ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
                {usePoints && (
                  <p className="text-xs text-orange-300">Discount: -RM {Math.min(userPoints * 0.01, totalPrice).toFixed(2)}</p>
                )}
              </div>
            )}

            <div className="flex items-center justify-between py-4 border-t border-gray-800 mb-4">
              <span className="text-gray-500 text-sm">Total</span>
              <div className="text-right">
                {usePoints && userPoints > 0 && (
                  <p className="text-xs text-gray-500 line-through">RM {totalPrice.toFixed(2)}</p>
                )}
                <span className="font-bold text-lg">RM {finalPrice.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={placeOrder}
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-white font-bold py-4 rounded-2xl transition-all disabled:opacity-50 text-sm"
            >
              {loading ? 'Placing order...' : `Place Order — RM ${finalPrice.toFixed(2)}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerPage;