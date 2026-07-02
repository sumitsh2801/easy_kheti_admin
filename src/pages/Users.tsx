import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';
import { Users as UsersIcon, Shield, Search, Lock, Unlock, Map, Leaf } from 'lucide-react';
import Loader from '../components/Loader';
import UserProfileModal from '../components/UserProfileModal';

export default function Users() {
  const queryClient = useQueryClient();
  const [expandedUser, setExpandedUser] = useState<number | null>(null);
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isVerified, setIsVerified] = useState<string>('');
  const [page, setPage] = useState<number>(1);

  const { data: usersData, isLoading } = useQuery({
    queryKey: ['adminUsers', roleFilter, searchQuery, isVerified, page],
    queryFn: async () => {
      let url = `/admin/users/?page=${page}`;
      if (roleFilter) url += `&role=${roleFilter}`;
      if (searchQuery) url += `&search=${searchQuery}`;
      if (isVerified) url += `&is_verified=${isVerified}`;
      const res = await api.get(url);
      return res.data;
    }
  });

  const users = usersData?.results || [];
  const totalCount = usersData?.count || 0;
  const totalPages = Math.ceil(totalCount / 20);

  const { data: userDetails, isLoading: isDetailsLoading } = useQuery({
    queryKey: ['adminUserDetails', expandedUser],
    queryFn: async () => {
      if (!expandedUser) return null;
      const res = await api.get(`/admin/users/${expandedUser}/`);
      return res.data;
    },
    enabled: !!expandedUser
  });

  const toggleUserStatus = useMutation({
    mutationFn: async ({ userId, isActive }: { userId: number, isActive: boolean }) => {
      const res = await api.patch(`/admin/users/${userId}/`, { is_active: isActive });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      queryClient.invalidateQueries({ queryKey: ['adminUserDetails'] });
    }
  });

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#1D3D33]">Users</h1>
          <p className="text-sm text-gray-500 mt-1">Manage customers, farmers, and partners</p>
        </div>
        
        <div className="flex space-x-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Search by name or phone..." 
              className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm w-64 focus:ring-[#1D3D33] focus:border-[#1D3D33] outline-none"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
            />
          </div>
          <select 
            className="border border-gray-300 rounded-lg px-4 py-2 bg-white focus:ring-[#1D3D33] focus:border-[#1D3D33] text-sm outline-none"
            value={roleFilter}
            onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          >
            <option value="">All Roles</option>
            <option value="CUSTOMER">Customer/Farmer</option>
            <option value="PARTNER">Partner</option>
            <option value="ADMIN">Admin</option>
          </select>
          {roleFilter === 'PARTNER' && (
            <select 
              className="border border-gray-300 rounded-lg px-4 py-2 bg-white focus:ring-[#1D3D33] focus:border-[#1D3D33] text-sm outline-none"
              value={isVerified}
              onChange={(e) => { setIsVerified(e.target.value); setPage(1); }}
            >
              <option value="">All Statuses</option>
              <option value="true">Verified</option>
              <option value="false">Pending Verification</option>
            </select>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-[#E5E7EB] overflow-hidden">
        {users?.length === 0 ? (
          <div className="text-center py-12">
            <UsersIcon size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No users found</h3>
            <p className="text-gray-500">There are no registered users matching your criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[#6B7280]">
                <tr>
                  <th className="px-6 py-4 font-medium">Phone Number</th>
                  <th className="px-6 py-4 font-medium">Name</th>
                  <th className="px-6 py-4 font-medium">Role</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Joined</th>
                  <th className="px-6 py-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {users?.map((user: any) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {user.phone_number}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {user.profile?.first_name || 'No Name'} {user.profile?.last_name || ''}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        user.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' :
                        user.role === 'PARTNER' ? 'bg-blue-100 text-blue-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`flex items-center text-xs font-medium ${user.is_active ? 'text-green-600' : 'text-red-600'}`}>
                        {user.is_active ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => setExpandedUser(user.id)}
                        className="text-[#1D3D33] font-medium hover:underline text-sm"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-[#E5E7EB] flex items-center justify-between bg-white">
                <span className="text-sm text-gray-700">
                  Showing <span className="font-semibold">{((page - 1) * 20) + 1}</span> to <span className="font-semibold">{Math.min(page * 20, totalCount)}</span> of <span className="font-semibold">{totalCount}</span> entries
                </span>
                <div className="inline-flex mt-2 xs:mt-0 space-x-2">
                  <button 
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="flex items-center justify-center px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    Prev
                  </button>
                  <button 
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="flex items-center justify-center px-3 py-2 text-sm font-medium text-white bg-[#1D3D33] rounded hover:bg-[#152e26] disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <UserProfileModal 
        userId={expandedUser} 
        onClose={() => setExpandedUser(null)} 
      />
    </div>
  );
}
