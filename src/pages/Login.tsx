import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Tractor } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('admin@easykheti.com');
  const [password, setPassword] = useState('easykheti@123');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const response = await api.post('/auth/admin-login/', { email, password });
      const { access, user } = response.data;
      localStorage.setItem('adminToken', access);
      localStorage.setItem('adminUser', JSON.stringify(user));
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F6F3E6]">
      <div className="bg-white p-10 rounded-3xl shadow-[0px_2px_12px_rgba(29,61,51,0.06)] w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-[#D1FAE5] rounded-full flex items-center justify-center mb-4 text-[#1D3D33]">
            <Tractor size={32} />
          </div>
          <h1 className="text-3xl font-serif font-bold text-[#1D3D33]">Easy Kheti</h1>
          <p className="text-gray-500 mt-2 text-sm uppercase tracking-widest font-bold">Admin Portal</p>
        </div>

        {error && (
          <div className="bg-[#FEE2E2] text-[#EF4444] p-3 rounded-xl mb-6 text-sm font-medium text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-[#1D3D33] mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#F6F3E6] border-none rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#1D3D33]"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#1D3D33] mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#F6F3E6] border-none rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#1D3D33]"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-[#1D3D33] text-white font-bold py-3.5 rounded-full hover:bg-[#152e26] transition-colors shadow-lg mt-4"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
