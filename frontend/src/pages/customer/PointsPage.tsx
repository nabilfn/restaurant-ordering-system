import { useEffect, useState } from 'react';
import api from '../../services/api';
import Navbar from '../../components/Navbar';
import { getUser } from '../../services/auth';
import { useNavigate } from 'react-router-dom';
import { Skeleton, SectionHeader, Card } from '../../components/ui';

interface Transaction {
  id: number;
  points: number;
  type: 'earned' | 'redeemed';
  description: string;
  created_at: string;
  total_price: number;
}

const PointsPage = () => {
  const user = getUser();
  const navigate = useNavigate();
  const [points, setPoints] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    Promise.all([
      api.get(`/points/${user.id}`),
      api.get(`/points/${user.id}/history`)
    ]).then(([pointsRes, historyRes]) => {
      setPoints(pointsRes.data.points);
      setTransactions(historyRes.data.transactions);
      setLoading(false);
    });
  }, []);

  const totalEarned = transactions.filter(t => t.type === 'earned').reduce((sum, t) => sum + t.points, 0);
  const totalRedeemed = transactions.filter(t => t.type === 'redeemed').reduce((sum, t) => sum + t.points, 0);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar title="My Points" accentColor="bg-orange-500" />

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

        {/* Points balance card */}
        <Card className="p-8 mb-6 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-yellow-500" />
          <p className="text-gray-500 text-xs uppercase tracking-widest mb-2">Current Balance</p>
          {loading ? (
            <Skeleton className="h-16 w-32 mx-auto" />
          ) : (
            <>
              <p className="text-6xl font-bold text-white">{points}</p>
              <p className="text-orange-400 text-sm font-semibold mt-1">points</p>
              <p className="text-gray-600 text-xs mt-2">≈ RM {(points * 0.01).toFixed(2)} discount value</p>
            </>
          )}

          <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-gray-800">
            <div>
              <p className="text-green-400 font-bold text-lg">{totalEarned}</p>
              <p className="text-gray-600 text-xs mt-0.5">Total Earned</p>
            </div>
            <div>
              <p className="text-red-400 font-bold text-lg">{totalRedeemed}</p>
              <p className="text-gray-600 text-xs mt-0.5">Total Redeemed</p>
            </div>
          </div>
        </Card>

        {/* How it works */}
        <Card className="p-5 mb-6">
          <h3 className="font-bold text-sm mb-4">How Points Work</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-3.5 h-3.5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium">Earn 1 point per RM1 spent</p>
                <p className="text-gray-600 text-xs mt-0.5">Points are credited after each order</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 bg-orange-500/10 border border-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-3.5 h-3.5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium">Redeem points for discounts</p>
                <p className="text-gray-600 text-xs mt-0.5">100 points = RM1.00 off your order</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Transaction history */}
        <SectionHeader title="Transaction History" count={transactions.length} />

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-16" />)}
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-16 text-gray-700">
            <p className="font-medium">No transactions yet</p>
            <p className="text-sm mt-1">Place an order to start earning points</p>
          </div>
        ) : (
          <div className="space-y-2">
            {transactions.map(t => (
              <Card key={t.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${t.type === 'earned' ? 'bg-green-500/10 border border-green-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
                    <svg className={`w-4 h-4 ${t.type === 'earned' ? 'text-green-400' : 'text-red-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {t.type === 'earned' ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                      )}
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium">{t.description}</p>
                    <p className="text-gray-600 text-xs mt-0.5">{new Date(t.created_at).toLocaleString()}</p>
                  </div>
                </div>
                <p className={`font-bold text-sm ${t.type === 'earned' ? 'text-green-400' : 'text-red-400'}`}>
                  {t.type === 'earned' ? '+' : '-'}{t.points} pts
                </p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PointsPage;