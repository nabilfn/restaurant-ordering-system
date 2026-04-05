import { useEffect, useState } from 'react';
import api from '../../services/api';
import Navbar from '../../components/Navbar';
import { Badge, EmptyState, SectionHeader, Skeleton, Button, Card } from '../../components/ui';

interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: string;
  is_available: boolean;
  prep_time_estimate: number;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

const emptyForm = { name: '', price: '', category: '', prep_time_estimate: '' };

const roleStyle: Record<string, string> = {
  admin:    'bg-red-500/10 text-red-400 border-red-500/20',
  staff:    'bg-blue-500/10 text-blue-400 border-blue-500/20',
  kitchen:  'bg-green-500/10 text-green-400 border-green-500/20',
  customer: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
};

const AdminPage = () => {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [tab, setTab] = useState<'menu' | 'users'>('menu');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchItems(), fetchUsers()]).finally(() => setPageLoading(false));
  }, []);

  const fetchItems = async () => {
    const res = await api.get('/menu');
    setItems(res.data.items);
  };

  const fetchUsers = async () => {
    const res = await api.get('/menu/users');
    setUsers(res.data.users);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        price: parseFloat(form.price),
        category: form.category,
        prep_time_estimate: parseInt(form.prep_time_estimate),
      };
      if (editingId) {
        await api.put(`/menu/${editingId}`, payload);
      } else {
        await api.post('/menu', payload);
      }
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      fetchItems();
    } catch (err: any) {
      console.error('Submit error:', err);
      alert(err.response?.data?.message || 'Failed to save — check console for details');
    }
    setLoading(false);
  };

  const handleEdit = (item: MenuItem) => {
    setForm({
      name: item.name,
      price: item.price.toString(),
      category: item.category,
      prep_time_estimate: item.prep_time_estimate.toString(),
    });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this item?')) return;
    await api.delete(`/menu/${id}`);
    fetchItems();
  };

  const handleToggle = async (id: number) => {
    await api.patch(`/menu/${id}/toggle`);
    fetchItems();
  };

  const categories = [...new Set(items.map(i => i.category))];

  const inputClass = "w-full bg-gray-800 text-white rounded-xl px-4 py-3 border border-gray-700/50 focus:outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/20 transition text-sm placeholder-gray-600";

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar title="Admin Panel" accentColor="bg-red-500" />

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-1 mb-8 bg-gray-900 rounded-xl p-1 border border-gray-800 w-fit">
          <button
            onClick={() => setTab('menu')}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${tab === 'menu' ? 'bg-gray-800 text-white' : 'text-gray-500 hover:text-white'}`}
          >
            Menu Items
          </button>
          <button
            onClick={() => setTab('users')}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${tab === 'users' ? 'bg-gray-800 text-white' : 'text-gray-500 hover:text-white'}`}
          >
            Users
          </button>
        </div>

        {/* Menu Tab */}
        {tab === 'menu' && (
          <>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-bold text-lg">Menu Management</h2>
                <p className="text-gray-600 text-sm mt-0.5">{items.length} items</p>
              </div>
              <Button
                variant="primary"
                onClick={() => { setShowForm(true); setEditingId(null); setForm(emptyForm); }}
              >
                Add Item
              </Button>
            </div>

            {/* Form */}
            {showForm && (
              <Card className="p-6 mb-6">
                <h3 className="font-bold mb-5">{editingId ? 'Edit Item' : 'New Item'}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="text-gray-500 text-xs uppercase tracking-widest block mb-1.5">Name</label>
                    <input type="text" placeholder="e.g. Nasi Lemak" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label className="text-gray-500 text-xs uppercase tracking-widest block mb-1.5">Price (RM)</label>
                    <input type="number" placeholder="12.50" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label className="text-gray-500 text-xs uppercase tracking-widest block mb-1.5">Category</label>
                    <input type="text" placeholder="e.g. Main, Drinks" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label className="text-gray-500 text-xs uppercase tracking-widest block mb-1.5">Prep Time (min)</label>
                    <input type="number" placeholder="10" value={form.prep_time_estimate} onChange={e => setForm({ ...form, prep_time_estimate: e.target.value })} className={inputClass} />
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button variant="primary" onClick={handleSubmit} disabled={loading}>
                    {loading ? 'Saving...' : editingId ? 'Save Changes' : 'Add Item'}
                  </Button>
                  <Button variant="secondary" onClick={() => { setShowForm(false); setEditingId(null); setForm(emptyForm); }}>
                    Cancel
                  </Button>
                </div>
              </Card>
            )}

            {/* Items */}
            {pageLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-16" />)}
              </div>
            ) : items.length === 0 ? (
              <EmptyState title="No menu items" subtitle="Add your first item to get started" />
            ) : (
              categories.map(cat => (
                <div key={cat} className="mb-6">
                  <SectionHeader title={cat} count={items.filter(i => i.category === cat).length} />
                  <div className="space-y-2">
                    {items.filter(i => i.category === cat).map(item => (
                      <Card key={item.id} className={`p-4 flex items-center justify-between ${!item.is_available ? 'opacity-50' : ''}`}>
                        <div>
                          <div className="flex items-center gap-3">
                            <p className="font-semibold text-sm">{item.name}</p>
                            {!item.is_available && (
                              <span className="text-xs bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-lg">Unavailable</span>
                            )}
                          </div>
                          <p className="text-gray-600 text-xs mt-0.5">RM {Number(item.price).toFixed(2)} · {item.prep_time_estimate} min prep</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggle(item.id)}
                            className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition ${item.is_available ? 'bg-green-500/10 text-green-400 border-green-500/20 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-green-500/10 hover:text-green-400 hover:border-green-500/20'}`}
                          >
                            {item.is_available ? 'Available' : 'Unavailable'}
                          </button>
                          <Button variant="secondary" size="sm" onClick={() => handleEdit(item)}>Edit</Button>
                          <Button variant="danger" size="sm" onClick={() => handleDelete(item.id)}>Delete</Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ))
            )}
          </>
        )}

        {/* Users Tab */}
        {tab === 'users' && (
          <>
            <div className="mb-6">
              <h2 className="font-bold text-lg">Users</h2>
              <p className="text-gray-600 text-sm mt-0.5">{users.length} registered</p>
            </div>

            {pageLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-16" />)}
              </div>
            ) : (
              <div className="space-y-2">
                {users.map(user => (
                  <Card key={user.id} className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-9 h-9 bg-gray-800 rounded-xl flex items-center justify-center text-sm font-bold text-gray-400 border border-gray-700">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{user.name}</p>
                        <p className="text-gray-600 text-xs mt-0.5">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border capitalize ${roleStyle[user.role]}`}>
                        {user.role}
                      </span>
                      <span className="text-gray-700 text-xs hidden sm:block">
                        {new Date(user.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminPage;