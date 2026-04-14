import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';

export default function AdminUsers() {
    const { user, loading } = useAuth();
    const [users, setUsers] = useState([]);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (loading) return;

        // Not logged in → go to login
        if (!user) {
            router.visit('/login');
            return;
        }

        // Logged in but not admin → go to dashboard
        if (user.role !== 'admin') {
            router.visit('/dashboard');
            return;
        }

        fetchUsers();
    }, [user, loading]);

    const fetchUsers = async () => {
        const res = await api.get('/api/admin/users');
        setUsers(res.data);
    };

   const updateRole = async (id, role) => {
    const newRole = role === 'admin' ? 'user' : 'admin';
    await api.put(`/api/admin/users/${id}/role`, { role: newRole });
    setMessage('Role updated!');
    await fetchUsers(); // ← add await here
};

const deleteUser = async (id) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    await api.delete(`/api/admin/users/${id}`);
    setMessage('User deleted!');
    await fetchUsers(); // ← add await here too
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
                    {users.map(user => (
                        <tr key={user.id} className="border-t">
                            <td className="p-3">{user.id}</td>
                            <td className="p-3">{user.name}</td>
                            <td className="p-3">{user.email}</td>
                            <td className="p-3">
                                <span className={`px-2 py-1 rounded text-sm font-medium ${
                                    user.role === 'admin'
                                        ? 'bg-purple-100 text-purple-800'
                                        : 'bg-gray-100 text-gray-800'
                                }`}>
                                    {user.role}
                                </span>
                            </td>
                            <td className="p-3 space-x-2">
                                <button
                                    onClick={() => updateRole(user.id, user.role)}
                                    className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                                >
                                    Toggle Role
                                </button>
                                <button
                                    onClick={() => deleteUser(user.id)}
                                    className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
