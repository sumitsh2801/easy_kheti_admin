import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Check, X, Wrench, Calendar, MapPin, User, ChevronDown, ChevronUp } from 'lucide-react';
import PartnerProfileModal from '../components/PartnerProfileModal';

export default function Jobs() {
  const queryClient = useQueryClient();
  const [expandedJob, setExpandedJob] = useState<string | null>(null);
  const [previewPartner, setPreviewPartner] = useState<number | null>(null);

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['adminPendingJobs'],
    queryFn: async () => {
      const token = localStorage.getItem('adminToken');
      const res = await axios.get(`http://localhost:8000/api/v1/admin/jobs/pending-approval/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.data;
    }
  });

  const { data: jobDetails, isLoading: isDetailsLoading } = useQuery({
    queryKey: ['adminJobDetails', expandedJob],
    queryFn: async () => {
      if (!expandedJob) return null;
      const token = localStorage.getItem('adminToken');
      const res = await axios.get(`http://localhost:8000/api/v1/admin/jobs/${expandedJob}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.data;
    },
    enabled: !!expandedJob
  });

  const approveJob = useMutation({
    mutationFn: async ({ jobId, partnerId, force = false }: { jobId: string, partnerId: number, force?: boolean }) => {
      const token = localStorage.getItem('adminToken');
      const res = await axios.post(`http://localhost:8000/api/v1/admin/jobs/${jobId}/approve/`, {
        partner_id: partnerId,
        force_assign: force
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminPendingJobs'] });
      setExpandedJob(null);
    }
  });

  const rejectJob = useMutation({
    mutationFn: async (jobId: string) => {
      const token = localStorage.getItem('adminToken');
      const res = await axios.post(`http://localhost:8000/api/v1/admin/jobs/${jobId}/reject/`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminPendingJobs'] });
      setExpandedJob(null);
    }
  });

  if (isLoading) {
    return <div className="flex h-full items-center justify-center">Loading jobs...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#1D3D33]">Installation Jobs</h1>
          <p className="text-sm text-gray-500 mt-1">Assign jobs to interested partners</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-[#E5E7EB] overflow-hidden p-6">
        {jobs?.length === 0 ? (
          <div className="text-center py-12">
            <Wrench size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No pending job assignments</h3>
            <p className="text-gray-500">All requested installations are either assigned or not yet requested by customers.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs?.map((job: any) => (
              <div key={job.id} className="border border-gray-200 rounded-xl overflow-hidden shadow-sm bg-gray-50">
                <div 
                  className="p-5 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => setExpandedJob(expandedJob === job.id ? null : job.id)}
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="font-bold text-lg text-gray-900">Job #{job.id}</span>
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {job.interest_count} Interested
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      <div className="flex items-center"><User size={16} className="mr-1" /> {job.customer}</div>
                      <div className="flex items-center"><Calendar size={16} className="mr-1" /> {job.requested_date} ({job.requested_time_slot})</div>
                    </div>
                  </div>
                  <div>
                    <span className="font-bold text-lg text-[#1D3D33] mr-4">₹{job.total_fee}</span>
                    {expandedJob === job.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
                </div>

                {expandedJob === job.id && (
                  <div className="p-5 border-t border-gray-200 bg-white">
                    {isDetailsLoading ? (
                      <div className="text-sm text-gray-500">Loading details...</div>
                    ) : jobDetails ? (
                      <div className="space-y-4">
                        <div className="flex items-start text-sm text-gray-700 mb-4">
                          <MapPin size={16} className="mr-2 shrink-0 mt-0.5" />
                          <span>{jobDetails.customer_address}</span>
                        </div>
                        
                        <h4 className="font-semibold text-gray-900">Interested Partners</h4>
                        {jobDetails.interested_partners?.length === 0 ? (
                          <div className="text-sm text-gray-500">No partners have shown interest yet.</div>
                        ) : (
                          <div className="space-y-3">
                            {jobDetails.interested_partners?.map((partner: any) => (
                              <div key={partner.id} className="flex justify-between items-center p-3 border border-gray-100 rounded-lg bg-gray-50">
                                <div>
                                  <div className="font-medium text-gray-900">{partner.business_name}</div>
                                  <div className="text-sm text-gray-500">{partner.phone}</div>
                                  <button 
                                    onClick={() => setPreviewPartner(partner.id)}
                                    className="text-sm text-[#D97925] font-medium mt-1 hover:underline flex items-center"
                                  >
                                    <User size={14} className="mr-1" /> View Full Profile
                                  </button>
                                </div>
                                <button
                                  onClick={() => approveJob.mutate({ jobId: job.id, partnerId: partner.id })}
                                  className="bg-[#1D3D33] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#152e26] transition flex items-center"
                                  disabled={approveJob.isPending}
                                >
                                  <Check size={16} className="mr-1" /> Assign Job
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                          <div className="flex-1 mr-4">
                            <h4 className="font-semibold text-gray-900 text-sm mb-2 text-[#D97925]">Manual Override</h4>
                            <p className="text-xs text-gray-500 mb-2">Assign a specific partner ID manually, bypassing interest checks.</p>
                            <div className="flex space-x-2">
                              <input 
                                type="number" 
                                placeholder="Partner ID" 
                                className="border border-gray-300 rounded px-3 py-1 text-sm w-32"
                                id={`manual-partner-${job.id}`}
                              />
                              <button
                                onClick={() => {
                                  const input = document.getElementById(`manual-partner-${job.id}`) as HTMLInputElement;
                                  if (input && input.value) {
                                    approveJob.mutate({ jobId: job.id, partnerId: parseInt(input.value), force: true });
                                  }
                                }}
                                className="bg-[#D97925] text-white px-3 py-1 rounded text-sm hover:bg-[#b0601a]"
                              >
                                Force Assign
                              </button>
                            </div>
                          </div>

                           <button
                             onClick={() => rejectJob.mutate(job.id)}
                             className="text-red-600 hover:text-red-800 text-sm font-medium transition"
                             disabled={rejectJob.isPending}
                           >
                             Reject All Interests (Reset Job)
                           </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      
      <PartnerProfileModal 
        partnerId={previewPartner} 
        onClose={() => setPreviewPartner(null)} 
      />
    </div>
  );
}
