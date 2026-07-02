import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';
import { X, Phone, MapPin, User as UserIcon, Calendar, Leaf, Settings, Box, Briefcase, Lock, Unlock } from 'lucide-react';

interface UserProfileModalProps {
  userId: number | null;
  onClose: () => void;
}

export default function UserProfileModal({ userId, onClose }: UserProfileModalProps) {
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery({
    queryKey: ['adminUserDetails', userId],
    queryFn: async () => {
      if (!userId) return null;
      const res = await api.get(`/admin/users/${userId}/`);
      return res.data;
    },
    enabled: !!userId
  });

  const toggleUserStatus = useMutation({
    mutationFn: async ({ id, isActive }: { id: number, isActive: boolean }) => {
      const res = await api.patch(`/admin/users/${id}/`, { is_active: isActive });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      queryClient.invalidateQueries({ queryKey: ['adminUserDetails'] });
    }
  });

  if (!userId) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-xl my-8">
        <div className="flex justify-between items-center p-6 border-b border-gray-100 shrink-0">
          <h2 className="text-xl font-serif font-bold text-[#1D3D33]">User Profile</h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {isLoading ? (
            <div className="text-center text-gray-500 py-10">Loading user details...</div>
          ) : user ? (
            <div className="space-y-8">
              {/* Header Info */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50 p-6 rounded-xl border border-gray-100">
                <div className="flex items-center space-x-4">
                  <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center overflow-hidden border-2 border-gray-200 shadow-sm">
                    {user.profile?.avatar ? (
                      <img src={user.profile.avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon size={36} className="text-gray-400" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      {user.profile?.first_name || 'No Name'} {user.profile?.last_name || ''}
                    </h3>
                    <div className="flex items-center text-sm text-gray-600 mt-1">
                      <Phone size={14} className="mr-1" /> {user.phone_number}
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                        user.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' :
                        user.role === 'PARTNER' ? 'bg-blue-100 text-blue-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {user.role}
                      </span>
                      <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${user.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                        {user.is_active ? 'Active' : 'Suspended'}
                      </span>
                      <span className="text-xs text-gray-500">ID: {user.id}</span>
                    </div>
                  </div>
                </div>
                
                <button 
                  onClick={() => toggleUserStatus.mutate({ id: user.id, isActive: !user.is_active })}
                  className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition ${
                    user.is_active 
                      ? 'bg-red-50 text-red-700 hover:bg-red-100' 
                      : 'bg-green-50 text-green-700 hover:bg-green-100'
                  }`}
                  disabled={toggleUserStatus.isPending}
                >
                  {user.is_active ? <><Lock size={16} className="mr-2" /> Suspend Account</> : <><Unlock size={16} className="mr-2" /> Activate Account</>}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Account Settings */}
                <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                  <h4 className="font-semibold text-gray-900 mb-4 flex items-center border-b pb-2">
                    <Settings size={18} className="mr-2 text-gray-500" /> Account Preferences
                  </h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-500">Language</span>
                      <span className="text-gray-900 font-medium uppercase">{user.profile?.language || 'EN'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-500">Push Notifications</span>
                      <span className="text-gray-900 font-medium">{user.profile?.push_notifications_enabled ? 'Enabled' : 'Disabled'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-500">SMS Notifications</span>
                      <span className="text-gray-900 font-medium">{user.profile?.sms_notifications_enabled ? 'Enabled' : 'Disabled'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-500">Email</span>
                      <span className="text-gray-900 font-medium">{user.profile?.email || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-gray-500">Joined</span>
                      <span className="text-gray-900 font-medium">{new Date(user.created_at).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Addresses */}
                <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                  <h4 className="font-semibold text-gray-900 mb-4 flex items-center border-b pb-2">
                    <MapPin size={18} className="mr-2 text-gray-500" /> Saved Addresses
                  </h4>
                  {user.addresses?.length > 0 ? (
                    <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                      {user.addresses.map((addr: any) => (
                        <div key={addr.id} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                          <div className="flex justify-between items-start mb-1">
                            <span className="font-medium text-sm text-gray-900">{addr.title}</span>
                            {addr.is_default && <span className="bg-blue-100 text-blue-800 text-[10px] px-2 py-0.5 rounded-full font-bold">Default</span>}
                          </div>
                          <p className="text-xs text-gray-600 line-clamp-2">
                            {addr.street_address}, {addr.city}, {addr.state} {addr.postal_code}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 italic py-2 text-center">No addresses saved.</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {user.role !== 'PARTNER' && (
                  <>
                    {/* Farms */}
                    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center border-b pb-2">
                        <MapPin size={18} className="mr-2 text-[#10B981]" /> Registered Farms
                      </h4>
                      {user.farms?.length > 0 ? (
                        <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                          {user.farms.map((farm: any) => (
                            <div key={farm.id} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                              <p className="font-medium text-sm text-gray-900 mb-1">{farm.name || `Farm #${farm.id}`}</p>
                              <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                                <span className="bg-white px-2 py-1 rounded border border-gray-200">
                                  Area: {farm.area_sq_meters ? `${Number(farm.area_sq_meters).toFixed(2)} sq.m` : 'Unknown'}
                                </span>
                                <span className="bg-white px-2 py-1 rounded border border-gray-200">
                                  Perimeter: {farm.perimeter_meters ? `${Number(farm.perimeter_meters).toFixed(2)} m` : 'Unknown'}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 italic py-2 text-center">No farms registered.</p>
                      )}
                    </div>

                    {/* Plants */}
                    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center border-b pb-2">
                        <Leaf size={18} className="mr-2 text-[#10B981]" /> Crops / Plants
                      </h4>
                      {user.plants?.length > 0 ? (
                        <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                          {user.plants.map((plant: any) => (
                            <div key={plant.id} className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg border border-gray-100">
                              <div className="w-12 h-12 rounded-lg bg-gray-200 overflow-hidden shrink-0">
                                {plant.image ? (
                                  <img src={plant.image} alt="Crop" className="w-full h-full object-cover" />
                                ) : (
                                  <Leaf size={24} className="m-auto mt-3 text-gray-400" />
                                )}
                              </div>
                              <div>
                                <p className="font-medium text-sm text-gray-900 capitalize">{plant.crop_type || 'Unknown Crop'}</p>
                                <p className="text-xs text-gray-500 mt-0.5">
                                  Health: <span className={
                                    plant.health_status?.toLowerCase().includes('healthy') ? 'text-green-600 font-medium' : 'text-yellow-600 font-medium'
                                  }>{plant.health_status || 'Unknown'}</span>
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 italic py-2 text-center">No crops scanned.</p>
                      )}
                    </div>

                    {/* Order History */}
                    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center border-b pb-2">
                        <Box size={18} className="mr-2 text-[#D97925]" /> Recent Orders
                      </h4>
                      {user.orders?.length > 0 ? (
                        <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                          {user.orders.map((order: any) => (
                            <div key={order.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
                              <div>
                                <p className="font-medium text-sm text-gray-900">Order #{String(order.id).substring(0, 8)}</p>
                                <p className="text-xs text-gray-500 mt-0.5">{new Date(order.created_at).toLocaleDateString()}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-sm text-gray-900">₹{order.total_amount}</p>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold mt-1 inline-block ${
                                  order.status === 'DELIVERED' ? 'bg-green-100 text-green-800' :
                                  order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-blue-100 text-blue-800'
                                }`}>
                                  {order.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 italic py-2 text-center">No orders placed.</p>
                      )}
                    </div>
                  </>
                )}

                {/* Partner Details */}
                {user.role === 'PARTNER' && (
                  <>
                    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center border-b pb-2">
                        <Briefcase size={18} className="mr-2 text-blue-500" /> Partner Details
                      </h4>
                      {user.partner_profile ? (
                        <div className="space-y-3 text-sm">
                          <div className="flex justify-between py-1 border-b border-gray-50">
                            <span className="text-gray-500">Business Name</span>
                            <span className="text-gray-900 font-medium">{user.partner_profile.business_name}</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-gray-50">
                            <span className="text-gray-500">Status</span>
                            <span className={`font-medium ${user.partner_profile.is_verified ? 'text-green-600' : 'text-yellow-600'}`}>
                              {user.partner_profile.is_verified ? 'Verified' : 'Pending Verification'}
                            </span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-gray-50">
                            <span className="text-gray-500">Service Radius</span>
                            <span className="text-gray-900 font-medium">{user.partner_profile.max_service_radius_km} km</span>
                          </div>
                          <div className="pt-2">
                            <span className="text-gray-500 block mb-1">Supported Services</span>
                            <div className="flex flex-wrap gap-1">
                              {user.partner_profile.supported_services_details?.map((s: any) => (
                                <span key={s.id} className="bg-gray-100 text-gray-800 text-[10px] px-2 py-1 rounded">{s.name}</span>
                              ))}
                              {user.partner_profile.supported_categories_details?.map((c: any) => (
                                <span key={c.id} className="bg-gray-100 text-gray-800 text-[10px] px-2 py-1 rounded">{c.name} (Cat)</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-red-500 italic py-2 text-center">Partner profile not found.</p>
                      )}
                    </div>
                    
                    {/* Partner Jobs */}
                    {user.partner_jobs && (
                      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm col-span-1 lg:col-span-2">
                        <h4 className="font-semibold text-gray-900 mb-4 flex items-center border-b pb-2">
                          <Briefcase size={18} className="mr-2 text-blue-500" /> Jobs History
                        </h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <h5 className="text-sm font-bold text-gray-700 mb-3">Assigned Jobs ({user.partner_jobs.assigned?.length || 0})</h5>
                            {user.partner_jobs.assigned?.length > 0 ? (
                              <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                                {user.partner_jobs.assigned.map((job: any) => (
                                  <div key={job.id} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                                    <div className="flex justify-between items-center mb-1">
                                      <p className="font-medium text-sm text-gray-900">Job #{String(job.id).substring(0, 8)}</p>
                                      <span className="bg-blue-100 text-blue-800 text-[10px] px-2 py-0.5 rounded-full font-bold">
                                        {job.status}
                                      </span>
                                    </div>
                                    <p className="text-xs text-gray-500">Order amount: ₹{job.order?.total_amount}</p>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm text-gray-500 italic py-2">No jobs assigned.</p>
                            )}
                          </div>
                          
                          <div>
                            <h5 className="text-sm font-bold text-gray-700 mb-3">Interested Jobs ({user.partner_jobs.interested?.length || 0})</h5>
                            {user.partner_jobs.interested?.length > 0 ? (
                              <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                                {user.partner_jobs.interested.map((interest: any) => (
                                  <div key={interest.id} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                                    <div className="flex justify-between items-center mb-1">
                                      <p className="font-medium text-sm text-gray-900">Job #{String(interest.id).substring(0, 8)}</p>
                                      <span className="bg-gray-200 text-gray-800 text-[10px] px-2 py-0.5 rounded-full font-bold">
                                        {interest.status}
                                      </span>
                                    </div>
                                    <p className="text-xs text-gray-500">Expressed: {new Date(interest.expressed_at).toLocaleDateString()}</p>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm text-gray-500 italic py-2">No interest shown.</p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          ) : null}
        </div>
        
        <div className="p-6 border-t border-gray-100 flex justify-end shrink-0">
          <button onClick={onClose} className="px-6 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
