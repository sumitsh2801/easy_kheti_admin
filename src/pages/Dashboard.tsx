import { useQuery } from '@tanstack/react-query';
import api from '../api';
import { Package, FolderTree, Wrench, AlertCircle } from 'lucide-react';
import Loader from '../components/Loader';

export default function Dashboard() {
  const { data: products, isLoading: isLoadingProducts } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await api.get('/admin/marketplace/products/');
      return res.data;
    }
  });

  const { data: categories, isLoading: isLoadingCats } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/admin/marketplace/categories/');
      return res.data;
    }
  });

  const { data: services, isLoading: isLoadingServices } = useQuery({
    queryKey: ['services'],
    queryFn: async () => {
      const res = await api.get('/admin/marketplace/services/');
      return res.data;
    }
  });

  if (isLoadingProducts || isLoadingCats || isLoadingServices) {
    return <Loader />;
  }

  const statCards = [
    { title: 'Total Products', value: products?.length || 0, icon: Package, color: 'text-[#D97925]', bg: 'bg-[#FFF7ED]' },
    { title: 'Categories', value: categories?.length || 0, icon: FolderTree, color: 'text-[#3B82F6]', bg: 'bg-[#DBEAFE]' },
    { title: 'Services', value: services?.length || 0, icon: Wrench, color: 'text-[#10B981]', bg: 'bg-[#D1FAE5]' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-[0px_2px_12px_rgba(29,61,51,0.06)] flex items-center space-x-4">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center ${stat.bg} ${stat.color}`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">{stat.title}</p>
              <p className="text-3xl font-serif font-bold text-[#1D3D33]">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-[#FEF3C7] border border-[#F59E0B] p-5 rounded-2xl flex items-start space-x-4">
        <AlertCircle className="text-[#F59E0B] flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="font-bold text-[#92400E]">Welcome to the new Admin Dashboard!</h3>
          <p className="text-[#B45309] text-sm mt-1">
            You can now manage your entire marketplace directly from this interface instead of using python seed scripts.
            Changes made here will instantly reflect on the mobile app.
          </p>
        </div>
      </div>
    </div>
  );
}
