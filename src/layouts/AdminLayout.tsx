import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, FolderTree, Wrench, Users, LogOut, Package, Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/categories', label: 'Categories', icon: FolderTree },
  { path: '/products', label: 'Products', icon: ShoppingBag },
  { path: '/services', label: 'Services', icon: Wrench },
  { path: '/partners', label: 'Partners', icon: Users },
  { path: '/jobs', label: 'Jobs', icon: Wrench },
  { path: '/orders', label: 'Orders', icon: Package },
  { path: '/users', label: 'Users', icon: Users },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-[#F6F3E6]">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static w-64 bg-white border-r border-[#E5E7EB] flex flex-col h-full shadow-[0px_2px_12px_rgba(29,61,51,0.06)] z-50 transition-transform duration-300 ease-in-out`}>
        <div className="p-6 border-b border-[#E5E7EB] flex justify-between items-center">
          <div className="flex flex-col items-center flex-1">
            <div className="w-12 h-12 bg-[#D1FAE5] rounded-full flex items-center justify-center mb-2 text-[#1D3D33]">
              <span className="font-serif font-bold text-xl">EK</span>
            </div>
            <h2 className="text-xl font-serif font-bold text-[#1D3D33]">Easy Kheti</h2>
            <span className="text-xs uppercase tracking-widest text-[#D97925] font-bold mt-1">Admin</span>
          </div>
          <button className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-full" onClick={() => setIsSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors font-medium text-sm ${
                  isActive
                    ? 'bg-[#1D3D33] text-white shadow-md'
                    : 'text-gray-600 hover:bg-[#F6F3E6] hover:text-[#1D3D33]'
                }`}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E5E7EB]">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 px-4 py-3 rounded-xl w-full text-left text-gray-600 hover:bg-[#FEE2E2] hover:text-[#EF4444] transition-colors font-medium text-sm"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-4 md:px-8 z-10 shadow-sm relative">
          <div className="flex items-center space-x-3">
            <button className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg" onClick={() => setIsSidebarOpen(true)}>
              <Menu size={20} />
            </button>
            <h1 className="text-lg font-serif font-bold text-[#1D3D33]">
              {NAV_ITEMS.find((item) => location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path)))?.label || 'Dashboard'}
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-600">Super Admin</span>
            <div className="w-8 h-8 bg-[#1D3D33] rounded-full flex items-center justify-center text-white font-bold text-xs">
              SA
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 relative">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
