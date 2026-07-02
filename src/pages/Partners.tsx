import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Check, X, ShieldAlert, Phone, MapPin, Eye } from 'lucide-react';
import PartnerProfileModal from '../components/PartnerProfileModal';

export default function Partners() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'pending' | 'verified'>('pending');
  const [selectedPartnerId, setSelectedPartnerId] = useState<number | null>(null);

  const { data: partners, isLoading } = useQuery({
    queryKey: ['adminPartners', activeTab],
    queryFn: async () => {
      const token = localStorage.getItem('adminToken');
      const endpoint = activeTab === 'pending' ? 'pending' : 'verified';
      const res = await axios.get(`http://localhost:8000/api/v1/admin/partners/${endpoint}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.data;
    }
  });

  const verifyPartner = useMutation({
    mutationFn: async (id: number) => {
      const token = localStorage.getItem('adminToken');
      const res = await axios.patch(`http://localhost:8000/api/v1/admin/partners/${id}/verify/`, {
        is_verified: true
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminPartners'] });
    }
  });

  const rejectPartner = useMutation({
    mutationFn: async (id: number) => {
      const token = localStorage.getItem('adminToken');
      const res = await axios.post(`http://localhost:8000/api/v1/admin/partners/${id}/reject/`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminPartners'] });
    }
  });

  if (isLoading) {
    return <div className="flex h-full items-center justify-center">Loading partners...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#1D3D33]">Partner Management</h1>
          <p className="text-sm text-gray-500 mt-1">Verify and manage service partners</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-[#E5E7EB] overflow-hidden">
        <div className="flex border-b border-[#E5E7EB]">
          <button 
            className={`flex-1 py-4 font-medium text-sm transition-colors ${activeTab === 'pending' ? 'text-[#D97925] border-b-2 border-[#D97925]' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('pending')}
          >
            Pending Approvals
          </button>
          <button 
            className={`flex-1 py-4 font-medium text-sm transition-colors ${activeTab === 'verified' ? 'text-[#D97925] border-b-2 border-[#D97925]' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('verified')}
          >
            Verified Partners
          </button>
        </div>

        <div className="p-6">
          {partners?.length === 0 ? (
            <div className="text-center py-12">
              <ShieldAlert size={48} className="mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900">No {activeTab} partners</h3>
              <p className="text-gray-500">There are currently no partners in this category.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {partners?.map((partner: any) => (
                <div key={partner.id} className="border border-gray-200 rounded-xl p-5 shadow-sm bg-gray-50">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-bold text-lg text-gray-900">{partner.business_name}</h3>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${partner.is_verified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {partner.is_verified ? 'Verified' : 'Pending'}
                    </span>
                  </div>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center text-sm text-gray-600">
                      <Phone size={16} className="mr-2" />
                      {partner.phone}
                    </div>
                    <div className="flex items-start text-sm text-gray-600">
                      <MapPin size={16} className="mr-2 mt-0.5 shrink-0" />
                      <span className="line-clamp-2">{partner.address}</span>
                    </div>
                  </div>

                  <div className="flex space-x-3 mt-4">
                    <button
                      onClick={() => setSelectedPartnerId(partner.id)}
                      className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition flex items-center justify-center"
                    >
                      <Eye size={16} className="mr-1" /> View Details
                    </button>
                  </div>

                  {!partner.is_verified && (
                    <div className="flex space-x-3 mt-4">
                      <button
                        onClick={() => verifyPartner.mutate(partner.id)}
                        className="flex-1 bg-[#1D3D33] text-white py-2 rounded-lg text-sm font-medium hover:bg-[#152e26] transition flex items-center justify-center"
                        disabled={verifyPartner.isPending}
                      >
                        <Check size={16} className="mr-1" /> Approve
                      </button>
                      <button
                        onClick={() => rejectPartner.mutate(partner.id)}
                        className="flex-1 bg-red-100 text-red-700 py-2 rounded-lg text-sm font-medium hover:bg-red-200 transition flex items-center justify-center"
                        disabled={rejectPartner.isPending}
                      >
                        <X size={16} className="mr-1" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {selectedPartnerId && (
        <PartnerProfileModal 
          partnerId={selectedPartnerId} 
          onClose={() => setSelectedPartnerId(null)} 
        />
      )}
    </div>
  );
}
