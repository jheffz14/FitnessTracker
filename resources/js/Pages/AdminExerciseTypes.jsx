import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { useAuth } from '../context/AuthContext';
import { Link } from '@inertiajs/react';
import api from '../lib/axios';

export default function AdminExerciseTypes() {
    const { user, loading } = useAuth();
    const [types, setTypes]         = useState([]);
    const [message, setMessage]     = useState('');
    const [error, setError]         = useState('');
    const [showForm, setShowForm]   = useState(false);
    const [editItem, setEditItem]   = useState(null);
    const [form, setForm]           = useState({ name: '', category: '', unit: '' });
    const [search, setSearch]       = useState('');
    const [pagination, setPagination] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);

    const categories = ['Cardio', 'Strength', 'Flexibility', 'Sports', 'Other'];
    const units      = ['minutes', 'km', 'reps', 'steps', 'calories'];

    useEffect(() => {
        if (loading) return;
        if (!user) { router.visit('/login'); return; }
        if (user.role !== 'admin') { router.visit('/dashboard'); return; }
        fetchTypes(currentPage, search);
    }, [user, loading, currentPage]);

    // Search debounce
    useEffect(() => {
        const delay = setTimeout(() => {
            setCurrentPage(1);
            fetchTypes(1, search);
        }, 400);
        return () => clearTimeout(delay);
    }, [search]);

    const fetchTypes = async (page = 1, searchTerm = '') => {
        const res = await api.get('/api/admin/exercise-types', {
            params: { page, search: searchTerm }
        });
        setTypes(res.data.data);
        setPagination(res.data);
    };

    const handleSubmit = async () => {
        setError('');
        try {
            if (editItem) {
                await api.put(`/api/admin/exercise-types/${editItem.id}`, form);
                setMessage('Exercise type updated!');
            } else {
                await api.post('/api/admin/exercise-types', form);
                setMessage('Exercise type added!');
            }
            setShowForm(false);
            setEditItem(null);
            setForm({ name: '', category: '', unit: '' });
            await fetchTypes(currentPage, search);
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong.');
        }
    };

    const handleEdit = (type) => {
        setEditItem(type);
        setForm({ name: type.name, category: type.category, unit: type.unit });
        setShowForm(true);
        setError('');
    };

    const toggleActive = async (type) => {
        await api.put(`/api/admin/exercise-types/${type.id}`, {
            is_active: !type.is_active
        });
        setMessage(`"${type.name}" ${!type.is_active ? 'activated' : 'deactivated'}!`);
        await fetchTypes(currentPage, search);
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this exercise type?')) return;
        await api.delete(`/api/admin/exercise-types/${id}`);
        setMessage('Exercise type deleted!');
        await fetchTypes(currentPage, search);
    };

    if (loading || !user || user.role !== 'admin') return null;

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold">Admin — Exercise Types</h1>
                <button
                    onClick={() => { setShowForm(true); setEditItem(null); setForm({ name: '', category: '', unit: '' }); setError(''); }}
                    className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                >
                    + Add New
                </button>
            </div>

            {message && <div className="mb-4 p-3 bg-green-100 text-green-800 rounded">{message}</div>}

            {/* Form */}
            {showForm && (
                <div className="mb-6 p-4 border rounded bg-gray-50">
                    <h2 className="font-semibold mb-3">{editItem ? 'Edit Exercise Type' : 'Add Exercise Type'}</h2>

                    {error && <div className="mb-3 p-2 bg-red-100 text-red-700 rounded">{error}</div>}

                    <div className="grid grid-cols-3 gap-3 mb-3">
                        <div>
                            <label className="text-sm font-medium">Name</label>
                            <input
                                type="text"
                                value={form.name}
                                onChange={e => setForm({ ...form, name: e.target.value })}
                                className="w-full mt-1 p-2 border rounded"
                                placeholder="e.g. Badminton"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Category</label>
                            <select
                                value={form.category}
                                onChange={e => setForm({ ...form, category: e.target.value })}
                                className="w-full mt-1 p-2 border rounded"
                            >
                                <option value="">Select category</option>
                                {categories.map(c => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Unit</label>
                            <select
                                value={form.unit}
                                onChange={e => setForm({ ...form, unit: e.target.value })}
                                className="w-full mt-1 p-2 border rounded"
                            >
                                <option value="">Select unit</option>
                                {units.map(u => (
                                    <option key={u} value={u}>{u}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={handleSubmit}
                            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                        >
                            {editItem ? 'Update' : 'Add'}
                        </button>
                        <button
                            onClick={() => { setShowForm(false); setEditItem(null); setError(''); }}
                            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Search */}
            <input
                type="text"
                placeholder="Search by name, category, or unit..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="mb-4 w-full p-2 border rounded"
            />

            {/* Table */}
            <table className="w-full border text-left">
                <thead className="bg-gray-100">
                    <tr>
                        <th className="p-3">ID</th>
                        <th className="p-3">Name</th>
                        <th className="p-3">Category</th>
                        <th className="p-3">Unit</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {types.map(type => (
                        <tr key={type.id} className="border-t">
                            <td className="p-3">{type.id}</td>
                            <td className="p-3">{type.name}</td>
                            <td className="p-3">{type.category}</td>
                            <td className="p-3">{type.unit}</td>
                            <td className="p-3">
                                <span className={`px-2 py-1 rounded text-sm font-medium ${
                                    type.is_active
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-red-100 text-red-800'
                                }`}>
                                    {type.is_active ? 'Active' : 'Inactive'}
                                </span>
                            </td>
                            <td className="p-3 space-x-2">
                                <button
                                    onClick={() => handleEdit(type)}
                                    className="px-3 py-1 bg-yellow-400 text-white rounded text-sm hover:bg-yellow-500"
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => toggleActive(type)}
                                    className={`px-3 py-1 rounded text-sm text-white ${
                                        type.is_active
                                            ? 'bg-orange-400 hover:bg-orange-500'
                                            : 'bg-green-500 hover:bg-green-600'
                                    }`}
                                >
                                    {type.is_active ? 'Deactivate' : 'Activate'}
                                </button>
                                <button
                                    onClick={() => handleDelete(type.id)}
                                    className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Pagination */}
            {pagination && (
                <div className="mt-4 flex items-center gap-2">
                    <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(p => p - 1)}
                        className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
                    >
                        ← Prev
                    </button>
                    <span className="text-sm text-gray-600">
                        Page {pagination.current_page} of {pagination.last_page}
                        {' '}({pagination.total} types)
                    </span>
                    <button
                        disabled={currentPage === pagination.last_page}
                        onClick={() => setCurrentPage(p => p + 1)}
                        className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
                    >
                        Next →
                    </button>
                </div>

            )}
                <div className="flex items-center gap-4" style={{ marginTop: '3rem' }}>
                    <button
                        onClick={() => router.visit('/dashboard')}
                        className="text-gray-600 hover:text-gray-900 flex items-center gap-1 transition-colors"
                    >
                        ← <span className="underline">Back to Dashboard</span>
                    </button>
                </div>
        </div>

    );
}
