import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { useAuth } from '../context/AuthContext';
import { Link } from '@inertiajs/react';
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
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-4">Admin — Manage Users</h1>

            {message && (
                <div className="mb-4 p-3 bg-green-100 text-green-800 rounded">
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
            />

            {/* Table */}
            <table className="w-full border text-left">
                <thead className="bg-gray-100">
                    <tr>
                        <th className="p-3">ID</th>
                        <th className="p-3">Name</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Role</th>
                        <th className="p-3">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(u => (
                        <tr key={u.id} className="border-t">
                            <td className="p-3">{u.id}</td>
                            <td className="p-3">{u.name}</td>
                            <td className="p-3">{u.email}</td>
                            <td className="p-3">
                                <span className={`px-2 py-1 rounded text-sm font-medium ${
                                    u.role === 'admin'
                                        ? 'bg-purple-100 text-purple-800'
                                        : 'bg-gray-100 text-gray-800'
                                }`}>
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
                        className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
                    >
                        ← Prev
                    </button>

                    <span className="text-sm text-gray-600">
                        Page {pagination.current_page} of {pagination.last_page}
                        {' '}({pagination.total} users)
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
