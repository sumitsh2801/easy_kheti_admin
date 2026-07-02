import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api';
import { X, Phone, MapPin, Briefcase, Calendar, Info } from 'lucide-react';

interface PartnerProfileModalProps {
  partnerId: number | null;
  onClose: () => void;
}

export default function PartnerProfileModal({ partnerId, onClose }: PartnerProfileModalProps) {
  const { data: partner, isLoading } = useQuery({
    queryKey: ['adminPartnerDetail', partnerId],
    queryFn: async () => {
      if (!partnerId) return null;
      const res = await api.get(`/admin/partners/${partnerId}/`);
      return res.data;
    },
    enabled: !!partnerId
  });

  if (!partnerId) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h2 className="text-xl font-serif font-bold text-[#1D3D33]">Partner Profile</h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {isLoading ? (
            <div className="text-center text-gray-500 py-10">Loading profile details...</div>
          ) : partner ? (
            <div className="space-y-6">
              {/* Basic Info */}
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{partner.business_name}</h3>
                <div className="flex flex-col gap-2 text-sm text-gray-600">
                  <div className="flex items-center"><Phone size={16} className="mr-2" /> {partner.phone}</div>
                  <div className="flex items-start"><MapPin size={16} className="mr-2 mt-0.5 shrink-0" /> {partner.address}</div>
                </div>
              </div>

              {/* Status */}
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-500 mb-1">Verification Status</div>
                  <div className="font-semibold text-gray-900">{partner.is_verified ? 'Verified' : 'Pending Verification'}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">Service Radius</div>
                  <div className="font-semibold text-gray-900">{partner.max_service_radius_km} km</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">Documents</div>
                  <div className="font-semibold text-gray-900">
                    {partner.verification_documents ? (
                      <a href={partner.verification_documents} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                        View Document
                      </a>
                    ) : 'N/A'}
                  </div>
                </div>
              </div>

              {/* Services */}
              <div>
                <h4 className="font-bold text-lg text-gray-900 flex items-center mb-3">
                  <Briefcase size={18} className="mr-2 text-[#D97925]" /> Offered Services
                </h4>
                {partner.supported_services_details?.length > 0 || partner.supported_categories_details?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {partner.supported_categories_details?.map((cat: any) => (
                      <span key={`cat-${cat.id}`} className="bg-[#EBF5F3] text-[#1D3D33] px-3 py-1 rounded-full text-sm font-medium border border-[#10B981]/20">
                        {cat.name}
                      </span>
                    ))}
                    {partner.supported_services_details?.map((serv: any) => (
                      <span key={`serv-${serv.id}`} className="bg-[#FFF0E5] text-[#E85D22] px-3 py-1 rounded-full text-sm font-medium border border-[#E85D22]/20">
                        {serv.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">No services listed.</p>
                )}
              </div>

              {/* Availability */}
              <div>
                <h4 className="font-bold text-lg text-gray-900 flex items-center mb-3">
                  <Calendar size={18} className="mr-2 text-[#D97925]" /> Weekly Availability
                </h4>
                {partner.availabilities && partner.availabilities.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {partner.availabilities.map((avail: any) => {
                      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
                      return (
                        <div key={avail.id} className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm flex justify-between items-center">
                          <span className="font-medium text-gray-800">{days[avail.day_of_week]}</span>
                          <span className="text-sm font-semibold text-gray-700">
                            {avail.start_time} - {avail.end_time}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">No availability schedule set.</p>
                )}
              </div>

              {/* Note */}
              <div className="bg-blue-50 p-4 rounded-xl flex items-start text-blue-800 text-sm">
                <Info size={18} className="mr-2 mt-0.5 shrink-0" />
                <p>This information is provided by the partner. Please verify their business details and tax ID before assigning them high-value jobs.</p>
              </div>
            </div>
          ) : null}
        </div>
        
        <div className="p-6 border-t border-gray-100 flex justify-end">
          <button onClick={onClose} className="px-5 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
