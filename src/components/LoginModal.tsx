import React, { useState } from 'react';
import { Lock, X, Loader2, AlertCircle } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (password: string) => Promise<boolean>;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    const success = await onLogin(password);
    if (success) {
      onClose();
      setPassword('');
    } else {
      setError('รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่');
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-[#1a2744]/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-300 relative">
        <button 
          onClick={onClose}
          className="absolute right-6 top-6 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={24} />
        </button>

        <div className="w-16 h-16 bg-[#faf6ed] rounded-full flex items-center justify-center mx-auto mb-6">
          <Lock className="w-8 h-8 text-[#d4a039]" />
        </div>

        <h3 className="text-2xl font-black text-center text-[#1a2744] mb-2">เข้าสู่ระบบเจ้าหน้าที่</h3>
        <p className="text-gray-500 text-center text-sm mb-8 font-medium">กรุณากรอกรหัสผ่านเพื่อเข้าถึงระบบบริหารจัดการ</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <input 
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="รหัสผ่าน"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all"
              autoFocus
            />
            {error && (
              <div className="flex items-center gap-2 text-rose-500 text-xs font-bold px-2 animate-in slide-in-from-top-1">
                <AlertCircle size={14} />
                {error}
              </div>
            )}
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-[#1a2744] text-white py-4 rounded-2xl text-sm font-black hover:bg-[#243456] transition-all shadow-xl shadow-[#1a2744]/20 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'เข้าสู่ระบบ'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginModal;
