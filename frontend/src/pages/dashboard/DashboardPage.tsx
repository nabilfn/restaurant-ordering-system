import { useEffect, useState } from 'react';
import api from '../../services/api';
import Navbar from '../../components/Navbar';
import { StatCard, SectionHeader, Skeleton, Card } from '../../components/ui';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

interface Stats {
  total_completed: number;
  today_orders: number;
  total_revenue: number;
  today_revenue: number;
  avg_prep_time: number;
}

interface RevenueData  { date: string; revenue: number; orders: number; }
interface HourlyData   { hour: number; orders: number; }
interface PopularItem  { name: string; category: string; total_ordered: number; total_revenue: number; }
interface ForecastDay  { date: string; day: string; predicted_revenue: number; }
interface TrafficHour  { hour: string; predicted_customers: number; }
interface PeakHour     { hour: string; predicted_customers: number; }

const ACCENT = ['#f97316', '#3b82f6', '#a855f7', '#22c55e', '#eab308'];

const tooltipStyle = {
  contentStyle: {
    backgroundColor: '#111827',
    border: '1px solid #1f2937',
    borderRadius: '12px',
    color: '#fff',
    fontSize: '12px',
  }
};

const DashboardPage = () => {
  const [stats, setStats]       = useState<Stats | null>(null);
  const [revenue, setRevenue]   = useState<RevenueData[]>([]);
  const [hourly, setHourly]     = useState<HourlyData[]>([]);
  const [popular, setPopular]   = useState<PopularItem[]>([]);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [traffic, setTraffic]   = useState<TrafficHour[]>([]);
  const [peaks, setPeaks]       = useState<PeakHour[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statsRes, revenueRes, hourlyRes, popularRes, forecastRes, trafficRes, peaksRes] = await Promise.all([
          api.get('/analytics/stats'),
          api.get('/analytics/revenue'),
          api.get('/analytics/hourly'),
          api.get('/analytics/popular'),
          fetch('http://localhost:8000/predict/revenue-forecast').then(r => r.json()),
          fetch('http://localhost:8000/predict/customer-traffic').then(r => r.json()),
          fetch('http://localhost:8000/predict/peak-hours').then(r => r.json()),
        ]);
        setStats(statsRes.data.data);
        setRevenue(revenueRes.data.data);
        setHourly(hourlyRes.data.data);
        setPopular(popularRes.data.data);
        setForecast(forecastRes.forecast);
        setTraffic(trafficRes.traffic);
        setPeaks(peaksRes.peak_hours);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar title="Analytics" accentColor="bg-purple-500" />

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">

        {/* Overall Stats */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-20" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <StatCard label="Total Orders"     value={stats?.total_completed || 0}                         color="text-orange-400" bg="bg-gray-900 border-gray-800" />
            <StatCard label="Today's Orders"   value={stats?.today_orders || 0}                            color="text-blue-400"   bg="bg-gray-900 border-gray-800" />
            <StatCard label="Total Revenue"    value={`RM ${Number(stats?.total_revenue || 0).toFixed(2)}`}  color="text-green-400"  bg="bg-gray-900 border-gray-800" />
            <StatCard label="Today's Revenue"  value={`RM ${Number(stats?.today_revenue || 0).toFixed(2)}`}  color="text-purple-400" bg="bg-gray-900 border-gray-800" />
            <StatCard label="Avg Prep Time"    value={`${Number(stats?.avg_prep_time || 0).toFixed(1)}m`}    color="text-yellow-400" bg="bg-gray-900 border-gray-800" />
          </div>
        )}

        {/* Revenue + Forecast */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-bold text-sm">Actual Revenue</h3>
              <span className="text-xs text-gray-600">Last 7 days</span>
            </div>
            <p className="text-gray-600 text-xs mb-5">Completed orders only</p>
            {loading ? <Skeleton className="h-48" /> : revenue.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-gray-700 text-sm">No completed orders yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={revenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="date" tick={{ fill: '#4b5563', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#4b5563', fontSize: 10 }} />
                  <Tooltip {...tooltipStyle} />
                  <Line type="monotone" dataKey="revenue" stroke="#22c55e" strokeWidth={2} dot={{ fill: '#22c55e', r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-bold text-sm">Revenue Forecast</h3>
              <span className="text-xs text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-lg">AI Predicted</span>
            </div>
            <p className="text-gray-600 text-xs mb-5">Next 7 days — weekends highlighted</p>
            {loading ? <Skeleton className="h-48" /> : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={forecast}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="day" tick={{ fill: '#4b5563', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#4b5563', fontSize: 10 }} />
                  <Tooltip {...tooltipStyle} formatter={(val: number) => [`RM ${val}`, 'Forecast']} />
                  <Bar dataKey="predicted_revenue" radius={[4, 4, 0, 0]}>
                    {forecast.map((_, i) => (
                      <Cell key={i} fill={['Sat', 'Sun'].includes(forecast[i]?.day) ? '#a855f7' : '#6366f1'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>
        </div>

        {/* Hourly + Traffic */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-bold text-sm">Orders Per Hour</h3>
              <span className="text-xs text-gray-600">Today</span>
            </div>
            <p className="text-gray-600 text-xs mb-5">Actual order volume by hour</p>
            {loading ? <Skeleton className="h-48" /> : hourly.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-gray-700 text-sm">No orders today yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={hourly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="hour" tick={{ fill: '#4b5563', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#4b5563', fontSize: 10 }} />
                  <Tooltip {...tooltipStyle} />
                  <Bar dataKey="orders" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-bold text-sm">Customer Traffic</h3>
              <span className="text-xs text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2 py-0.5 rounded-lg">AI Predicted</span>
            </div>
            <p className="text-gray-600 text-xs mb-5">Expected customers per hour today</p>
            {loading ? <Skeleton className="h-48" /> : (
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={traffic}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="hour" tick={{ fill: '#4b5563', fontSize: 10 }} interval={2} />
                  <YAxis tick={{ fill: '#4b5563', fontSize: 10 }} />
                  <Tooltip {...tooltipStyle} formatter={(val: number) => [val, 'Customers']} />
                  <Line type="monotone" dataKey="predicted_customers" stroke="#f97316" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Card>
        </div>

        {/* Popular Items + Peak Hours + Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Popular Items */}
          <Card className="p-6 lg:col-span-1">
            <SectionHeader title="Top Items" />
            {loading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <Skeleton key={i} className="h-10" />)}
              </div>
            ) : popular.length === 0 ? (
              <div className="text-gray-700 text-sm text-center py-8">No orders yet</div>
            ) : (
              <div className="space-y-4">
                {popular.map((item, i) => (
                  <div key={item.name}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-600 w-4">{i + 1}</span>
                        <p className="text-sm font-medium">{item.name}</p>
                      </div>
                      <p className="text-xs text-gray-500">{item.total_ordered} sold</p>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-1">
                      <div
                        className="h-1 rounded-full"
                        style={{
                          width: `${(item.total_ordered / popular[0].total_ordered) * 100}%`,
                          backgroundColor: ACCENT[i]
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Peak Hours */}
          <Card className="p-6">
            <SectionHeader title="Peak Hours" />
            <p className="text-gray-600 text-xs mb-4">AI predicted busiest times</p>
            <div className="space-y-3">
              {peaks.map((peak, i) => (
                <div key={peak.hour} className="flex items-center justify-between bg-gray-800 rounded-xl px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-gray-500 w-4">{i + 1}</span>
                    <p className="font-semibold text-sm">{peak.hour}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-orange-400 font-bold text-sm">{peak.predicted_customers}</p>
                    <p className="text-gray-600 text-xs">customers</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Smart Alerts */}
          <Card className="p-6">
            <SectionHeader title="Smart Alerts" />
            <p className="text-gray-600 text-xs mb-4">AI-generated recommendations</p>
            <div className="space-y-3">
              {popular.length > 0 && (
                <div className="bg-orange-500/5 border border-orange-500/15 rounded-xl p-3">
                  <p className="text-xs font-semibold text-orange-400 mb-1">High Demand</p>
                  <p className="text-xs text-gray-400"><span className="text-white font-medium">{popular[0]?.name}</span> is your top seller — ensure sufficient stock</p>
                </div>
              )}
              {peaks.length > 0 && (
                <div className="bg-blue-500/5 border border-blue-500/15 rounded-xl p-3">
                  <p className="text-xs font-semibold text-blue-400 mb-1">Peak Rush</p>
                  <p className="text-xs text-gray-400">Busiest hour at <span className="text-white font-medium">{peaks[0]?.hour}</span> — prepare kitchen staff in advance</p>
                </div>
              )}
              {forecast.length > 0 && (
                <div className="bg-purple-500/5 border border-purple-500/15 rounded-xl p-3">
                  <p className="text-xs font-semibold text-purple-400 mb-1">Weekend Forecast</p>
                  <p className="text-xs text-gray-400">Expected revenue of <span className="text-white font-medium">RM {forecast.filter(f => ['Sat', 'Sun'].includes(f.day)).reduce((s, f) => s + f.predicted_revenue, 0).toFixed(0)}</span> this weekend</p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;