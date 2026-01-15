import { useEffect, useState } from 'react';
import api from '../../services/api';
import Skeleton from '../../components/common/Skeleton';

interface User {
  id: number;
  email: string;
  fullName: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  useEffect(() => {
      const timer = setTimeout(() => setDebouncedSearch(search), 500);
      return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    fetchUsers();
  }, [debouncedSearch, roleFilter, statusFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      let url = '/users?';
      if (debouncedSearch) url += `search=${debouncedSearch}&`;
      if (roleFilter) url += `role=${roleFilter}&`;
      if (statusFilter) url += `isActive=${statusFilter}&`;
      
      const response = await api.get(url);
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (user: User) => {
      try {
          await api.patch(`/users/${user.id}/status`, { isActive: !user.isActive });
          setUsers(users.map(u => u.id === user.id ? { ...u, isActive: !u.isActive } : u));
      } catch (error) {
          console.error('Failed to update user status', error);
          alert('Failed to update status');
      }
  };

  const deleteUser = async (id: number) => {
      if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
          try {
              await api.delete(`/users/${id}`);
              setUsers(users.filter(u => u.id !== id));
              if (selectedUserId === id) setSelectedUserId(null);
          } catch (error) {
              console.error('Failed to delete user', error);
              alert('Failed to delete user');
          }
      }
  };

  return (
    <div>
      <div className="sm:flex sm:items-center mb-6">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">User Management</h1>
          <p className="mt-2 text-sm text-gray-700">
            A list of all the users in your account including their name, title, email and role.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
              <input
                  type="text"
                  placeholder="Search users..."
                  className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 px-3"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
              />
          </div>
          <div className="sm:w-48">
              <select
                  className="block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm sm:leading-6"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
              >
                  <option value="">All Roles</option>
                  <option value="admin">Admin</option>
                  <option value="user">User</option>
              </select>
          </div>
          <div className="sm:w-48">
              <select
                  className="block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm sm:leading-6"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
              >
                  <option value="">All Status</option>
                  <option value="true">Active</option>
                  <option value="false">Banned</option>
              </select>
          </div>
      </div>

      <div className="mt-8 flex flex-col">
        <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
              <table className="min-w-full divide-y divide-gray-300">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">ID</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Full Name</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Email</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Role</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
                    <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6"><span class="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {loading ? (
                      [...Array(5)].map((_, i) => (
                          <tr key={i}>
                              <td className="py-4 pl-4 pr-3 sm:pl-6"><Skeleton className="h-4 w-8" /></td>
                              <td className="px-3 py-4"><Skeleton className="h-4 w-32" /></td>
                              <td className="px-3 py-4"><Skeleton className="h-4 w-48" /></td>
                              <td className="px-3 py-4"><Skeleton className="h-4 w-16" /></td>
                              <td className="px-3 py-4"><Skeleton className="h-4 w-16" /></td>
                              <td className="px-3 py-4"><Skeleton className="h-4 w-20" /></td>
                          </tr>
                      ))
                  ) : users.map((user) => (
                    <tr 
                        key={user.id}
                        onClick={() => setSelectedUserId(user.id)}
                        className={`cursor-pointer transition-colors ${selectedUserId === user.id ? 'bg-indigo-50' : 'hover:bg-gray-50'}`}
                    >
                      <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">{user.id}</td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{user.fullName || 'N/A'}</td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{user.email}</td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
                            user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'
                        }`}>
                            {user.role}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
                            user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                            {user.isActive ? 'Active' : 'Banned'}
                        </span>
                      </td>
                      <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                        {user.role !== 'admin' && (
                            <>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); toggleStatus(user); }}
                                    className={`mr-4 ${user.isActive ? 'text-orange-600 hover:text-orange-900' : 'text-green-600 hover:text-green-900'}`}
                                >
                                    {user.isActive ? 'Ban' : 'Unban'}
                                </button>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); deleteUser(user.id); }}
                                    className="text-red-600 hover:text-red-900"
                                >
                                    Delete
                                </button>
                            </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}