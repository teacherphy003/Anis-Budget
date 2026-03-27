import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  FilePlus, 
  List, 
  CheckCircle, 
  UserCircle, 
  Landmark,
  ChevronDown,
  Menu,
  X,
  Settings as SettingsIcon,
  LogOut,
  LogIn
} from 'lucide-react';
import { User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User;
  isLoggedIn: boolean;
  onLogout: () => void;
  onOpenLogin: () => void;
  schoolName: string;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  activeTab, 
  setActiveTab, 
  currentUser, 
  isLoggedIn,
  onLogout,
  onOpenLogin,
  schoolName
}) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = isLoggedIn ? [
    { id: 'dashboard', label: 'แดชบอร์ด', icon: LayoutDashboard },
    { id: 'borrow', label: 'สัญญายืมเงิน', icon: FilePlus },
    { id: 'records', label: 'รายการยืม', icon: List },
    { id: 'clear', label: 'รายการส่งใช้เงิน', icon: CheckCircle },
  ] : [
    { id: 'borrow', label: 'สัญญายืมเงิน', icon: FilePlus },
  ];

  if (isLoggedIn && currentUser.role === 'admin') {
    navItems.push({ id: 'settings', label: 'ตั้งค่าระบบ', icon: SettingsIcon });
  }

  return (
    <div className="min-h-screen bg-[#faf6ed] text-[#1a2744] flex flex-col font-sans selection:bg-[#d4a039]/30">
      {/* Header */}
      <header className="bg-[#1a2744] text-white px-4 py-4 md:px-8 sticky top-0 z-50 shadow-lg no-print">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#d4a039] flex items-center justify-center shadow-lg shadow-[#d4a039]/20 rotate-3 hover:rotate-0 transition-transform">
              <Landmark className="w-5 h-5 text-[#1a2744]" />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-black leading-tight tracking-tight">{schoolName}</h1>
              <p className="text-[10px] text-[#f0d68a] font-black uppercase tracking-[0.2em] mt-0.5 opacity-80">ระบบยืมเงินอุดหนุน</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <div className="relative">
                <button 
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 text-xs text-[#f0d68a] hover:text-white transition-all bg-[#243456] px-3 py-1.5 rounded-full border border-[#d4a039]/20 group"
                >
                  <img src={currentUser.avatar} alt={currentUser.name} className="w-5 h-5 rounded-full group-hover:scale-110 transition-transform" />
                  <span className="hidden sm:inline font-black uppercase tracking-wider">{currentUser.name}</span>
                  <ChevronDown className={`w-3 h-3 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-3 w-64 bg-white rounded-3xl shadow-2xl border border-gray-100 py-3 z-50 animate-in fade-in zoom-in-95 duration-200">
                    <div className="px-4 py-2 border-b border-gray-50 mb-2">
                      <p className="text-[10px] uppercase tracking-widest text-gray-400 font-black">เจ้าหน้าที่การเงิน</p>
                    </div>
                    <div className="px-4 py-3 flex items-center gap-3">
                      <img src={currentUser.avatar} alt={currentUser.name} className="w-10 h-10 rounded-xl" />
                      <div>
                        <p className="font-bold text-[#1a2744]">{currentUser.name}</p>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider">ผู้ดูแลระบบ</p>
                      </div>
                    </div>
                    <div className="mt-2 pt-2 border-t border-gray-50 px-2">
                      <button 
                        onClick={() => {
                          onLogout();
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-rose-500 hover:bg-rose-50 rounded-2xl transition-colors text-xs font-black"
                      >
                        <LogOut className="w-4 h-4" />
                        ออกจากระบบ
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button 
                onClick={onOpenLogin}
                className="flex items-center gap-2 text-xs font-black text-[#1a2744] bg-[#d4a039] px-4 py-2 rounded-xl hover:bg-[#c49029] transition-all shadow-lg shadow-[#d4a039]/20"
              >
                <LogIn className="w-4 h-4" />
                เข้าสู่ระบบ (เจ้าหน้าที่)
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button 
              className="md:hidden text-white p-1 hover:bg-[#243456] rounded-lg transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b border-gray-100 px-4 sticky top-[72px] z-40 overflow-x-auto no-print shadow-sm">
        <div className="max-w-6xl mx-auto flex gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsMobileMenuOpen(false);
              }}
              className={`flex items-center gap-2 px-6 py-5 text-xs font-black uppercase tracking-widest transition-all relative whitespace-nowrap ${
                activeTab === item.id 
                  ? 'text-[#1a2744]' 
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
              }`}
            >
              <item.icon className={`w-4 h-4 ${activeTab === item.id ? 'text-[#d4a039]' : ''}`} />
              {item.label}
              {activeTab === item.id && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#d4a039] rounded-t-full shadow-[0_-2px_10px_rgba(212,160,57,0.3)]" />
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 px-4 py-8 md:px-8 max-w-6xl mx-auto w-full animate-in fade-in duration-500">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-[#1a2744] text-[#f0d68a] text-[10px] text-center py-6 px-4 mt-auto no-print border-t border-[#243456]">
        <p className="opacity-60 font-black uppercase tracking-[0.2em]">ระบบยืมเงินโรงเรียน | พัฒนาโดย นางสาวอานีซ๊ะ กาแม</p>
      </footer>
    </div>
  );
};

export default Layout;
