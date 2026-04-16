import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../lib/axios';

export default function AdminUsers() {
    const { user, loading } = useAuth();
    const [users, setUsers]         = useState([]);
    const [message, setMessage]     = useState('');
    const [search, setSearch]       = useState('');
    const [pagination, setPagination] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);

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
            fetchUsers(1, search);
        }, 400);
        return () => clearTimeout(delay);
    }, [search]);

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
                <h1 className="text-2xl font-bold mb-4">Admin — Manage Users</h1>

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
                <table className="w-full border text-left" style={{ borderColor: 'var(--border-color)' }}>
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
                                <td className="p-3">{u.name}</td>
                                <td className="p-3">{u.email}</td>
                                <td className="p-3">
                                    <span className="px-2 py-1 rounded text-sm font-medium" style={{
                                        background: u.role === 'admin' ? 'rgba(168, 85, 247, 0.1)' : 'var(--bg-hover)',
                                        color: u.role === 'admin' ? '#a855f7' : 'var(--text-muted)'
                                    }}>
                                        {u.role}
                                    </span>
                                </td>
                                <td className="p-3 space-x-2">
                                    <button
                                        onClick={() => updateRole(u.id, u.role)}
                                        className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                                    >
                                        Toggle Role
                                    </button>
                                    <button
                                        onClick={() => deleteUser(u.id)}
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
                            className="px-3 py-1 rounded disabled:opacity-50"
                            style={{ background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)' }}
                        >
                            ← Prev
                        </button>

                        <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                            Page {pagination.current_page} of {pagination.last_page}
                            {' '}({pagination.total} users)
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
                <div className="flex items-center gap-4" style={{ marginTop: '3rem' }}>
                    <button
                        onClick={() => router.visit('/dashboard')}
                        className="flex items-center gap-1 transition-colors hover:opacity-80"
                        style={{ color: 'var(--text-muted)' }}
                    >
                        ← <span className="underline">Back to Dashboard</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
