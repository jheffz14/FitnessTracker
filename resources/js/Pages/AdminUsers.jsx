import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../lib/axios';

export default function AdminUsers() {
    const { user, loading } = useAuth();
    const [users, setUsers]             = useState([]);
    const [message, setMessage]         = useState('');
    const [error, setError]             = useState(''); // Added for form errors
    const [search, setSearch]           = useState('');
    const [pagination, setPagination]   = useState(null);
    const [currentPage, setCurrentPage] = useState(1);

    // Modal & Form State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'user' });

    useEffect(() => {
        if (loading) return;
        if (!user) { router.visit('/login'); return; }
        if (user.role !== 'admin') { router.visit('/dashboard'); return; }
        fetchUsers(currentPage, search);
    }, [user, loading, currentPage]);

    const fetchUsers = async (page = 1, searchTerm = '') => {
        const res = await api.get('/api/admin/users', {
            params: { page, search: searchTerm }
        });
        setUsers(res.data.data);
        setPagination(res.data);
    };

    // Search with debounce
    useEffect(() => {
        const delay = setTimeout(() => {
            setCurrentPage(1);
            // fetchUsers(1, search);
            fetchUsers(currentPage, search);
        }, 400);
        return () => clearTimeout(delay);
    }, [search]);

    const handleAddUser = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await api.post('/api/admin/users', newUser);
            setIsModalOpen(false);
            setNewUser({ name: '', email: '', password: '', role: 'user' });
            setMessage('User created successfully!');
            // fetchUsers(1, search);
            fetchUsers(currentPage, search);
        } catch (err) {
            // setError(err.response?.data?.message || 'Failed to create user.');
            if (err.response?.data?.errors) {
                const errors = err.response.data.errors;
                const firstError = Object.values(errors)[0][0];
                setError(firstError);
            } else {
                setError(err.response?.data?.message || 'Failed to create user.');
            }
        }
    };

    const updateRole = async (id, role) => {
        const newRole = role === 'admin' ? 'user' : 'admin';
        await api.put(`/api/admin/users/${id}/role`, { role: newRole });
        setMessage('Role updated!');
        await fetchUsers(currentPage, search);
    };

    const deleteUser = async (id) => {
        if (!confirm('Are you sure you want to delete this user?')) return;
        await api.delete(`/api/admin/users/${id}`);
        setMessage('User deleted!');
        await fetchUsers(currentPage, search);
    };

    if (loading || !user || user.role !== 'admin') return null;

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-main)', color: 'var(--text-main)' }}>
            <Navbar />
            <div className="p-6 max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold">Admin — Manage Users</h1>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                    >
                        + Add User
                    </button>
                </div>

                {message && (
                    <div className="mb-4 p-3 rounded" style={{ background: 'rgba(22, 163, 74, 0.1)', color: '#16a34a', border: '1px solid rgba(22, 163, 74, 0.2)' }}>
                        {message}
                    </div>
                )}

                {/* Search */}
                <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="mb-4 w-full p-2 border rounded"
                    style={{ background: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-color)' }}
                />

                {/* Table */}
                <div className="overflow-x-auto border rounded-lg" style={{ borderColor: 'var(--border-color)' }}>
                    <table className="w-full text-left border-collapse">
                        <thead style={{ background: 'var(--bg-hover)' }}>
                            <tr>
                                <th className="p-3 border-b" style={{ borderColor: 'var(--border-color)' }}>ID</th>
                                <th className="p-3 border-b" style={{ borderColor: 'var(--border-color)' }}>Name</th>
                                <th className="p-3 border-b" style={{ borderColor: 'var(--border-color)' }}>Email</th>
                                <th className="p-3 border-b" style={{ borderColor: 'var(--border-color)' }}>Role</th>
                                <th className="p-3 border-b" style={{ borderColor: 'var(--border-color)' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody style={{ background: 'var(--bg-card)' }}>
                            {users.map(u => (
                                <tr key={u.id} className="border-t" style={{ borderColor: 'var(--border-color)' }}>
                                    <td className="p-3">{u.id}</td>
                                    <td className="p-3 font-medium">{u.name}</td>
                                    <td className="p-3">{u.email}</td>
                                    <td className="p-3">
                                        <span className="px-2 py-1 rounded text-xs font-bold uppercase" style={{
                                            background: u.role === 'admin' ? 'rgba(168, 85, 247, 0.1)' : 'var(--bg-hover)',
                                            color: u.role === 'admin' ? '#a855f7' : 'var(--text-muted)'
                                        }}>
                                            {u.role}
                                        </span>
                                    </td>
                                    <td className="p-3 space-x-2">
                                        <button onClick={() => updateRole(u.id, u.role)} className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600">
                                            Toggle Role
                                        </button>
                                        <button onClick={() => deleteUser(u.id)} className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600">
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {pagination && (
                    <div className="mt-4 flex items-center gap-2">
                        <button
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(p => p - 1)}
                            className="px-3 py-1 rounded disabled:opacity-50"
                            style={{ background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)' }}
                        >
                            ← Prev
                        </button>
                        <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                            Page {pagination.current_page} of {pagination.last_page}
                        </span>
                        <button
                            disabled={currentPage === pagination.last_page}
                            onClick={() => setCurrentPage(p => p + 1)}
                            className="px-3 py-1 rounded disabled:opacity-50"
                            style={{ background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)' }}
                        >
                            Next →
                        </button>
                    </div>
                )}
            </div>

            {/* CREATE USER MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="w-full max-w-md p-6 rounded-xl shadow-2xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
                        <h2 className="text-xl font-bold mb-4">Add New User</h2>
                        {error && <div className="mb-4 text-sm text-red-500">{error}</div>}

                        <form onSubmit={handleAddUser} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase mb-1 opacity-70">Full Name</label>
                                <input
                                    required type="text" className="w-full p-2 border rounded" style={{ background: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
                                    value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase mb-1 opacity-70">Email Address</label>
                                <input
                                    required type="email" className="w-full p-2 border rounded" style={{ background: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
                                    value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase mb-1 opacity-70">Password</label>
                                <input
                                    required type="password" className="w-full p-2 border rounded" style={{ background: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
                                    value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase mb-1 opacity-70">Initial Role</label>
                                <select
                                    className="w-full p-2 border rounded" style={{ background: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
                                    value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}
                                >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button type="submit" className="flex-1 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">Create User</button>
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2 bg-gray-500/20 rounded-lg font-medium hover:bg-gray-500/30">Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
