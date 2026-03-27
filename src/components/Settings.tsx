import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  Save, 
  Plus, 
  Trash2, 
  School,
  Calendar,
  Lock,
  ListTree
} from 'lucide-react';
import { SystemSettings } from '../types';

interface SettingsProps {
  settings: SystemSettings;
  onUpdate: (settings: SystemSettings) => Promise<void>;
}

const Settings: React.FC<SettingsProps> = ({ settings, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<SystemSettings>({ ...settings });
  const [newLoanType, setNewLoanType] = useState('');
  const [newDept, setNewDept] = useState('');

  const handleSave = async () => {
    setLoading(true);
    try {
      await onUpdate(formData);
      alert('บันทึกการตั้งค่าสำเร็จ');
    } catch (error) {
      console.error(error);
      alert('เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setLoading(false);
    }
  };

  const addLoanType = () => {
    if (newLoanType && !formData.loan_types.includes(newLoanType)) {
      setFormData({ ...formData, loan_types: [...formData.loan_types, newLoanType] });
      setNewLoanType('');
    }
  };

  const removeLoanType = (type: string) => {
    setFormData({ ...formData, loan_types: formData.loan_types.filter(t => t !== type) });
  };

  const addDept = () => {
    if (newDept && !formData.departments.includes(newDept)) {
      setFormData({ ...formData, departments: [...formData.departments, newDept] });
      setNewDept('');
    }
  };

  const removeDept = (dept: string) => {
    setFormData({ ...formData, departments: formData.departments.filter(d => d !== dept) });
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-[2.5rem] p-6 md:p-10 border border-gray-100 shadow-xl max-w-4xl mx-auto">
        <h2 className="text-2xl font-black mb-8 flex items-center gap-3 text-[#1a2744]">
          <SettingsIcon className="w-6 h-6 text-[#d4a039]" />
          ตั้งค่าระบบ
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Basic Info */}
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest">
                <School className="w-3.5 h-3.5" />
                ชื่อโรงเรียน
              </label>
              <input 
                type="text" 
                value={formData.school_name}
                onChange={(e) => setFormData({ ...formData, school_name: e.target.value })}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all" 
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest">
                <Calendar className="w-3.5 h-3.5" />
                ปีงบประมาณปัจจุบัน
              </label>
              <input 
                type="text" 
                value={formData.current_fiscal_year}
                onChange={(e) => setFormData({ ...formData, current_fiscal_year: e.target.value })}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all" 
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest">
                <Lock className="w-3.5 h-3.5" />
                รหัสผ่านแอดมิน (สำหรับยืนยันการลบ)
              </label>
              <input 
                type="password" 
                value={formData.admin_password_hash}
                onChange={(e) => setFormData({ ...formData, admin_password_hash: e.target.value })}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all" 
              />
            </div>
          </div>

          {/* Dynamic Lists */}
          <div className="space-y-6">
            {/* Loan Types */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest">
                <ListTree className="w-3.5 h-3.5" />
                ประเภทเงินยืม
              </label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={newLoanType}
                  onChange={(e) => setNewLoanType(e.target.value)}
                  placeholder="เพิ่มประเภทใหม่..."
                  className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039]" 
                />
                <button 
                  onClick={addLoanType}
                  className="bg-[#d4a039] text-white p-2 rounded-xl hover:bg-[#c49029] transition-all"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-1">
                {formData.loan_types.map(type => (
                  <span key={type} className="bg-[#faf6ed] text-[#1a2744] px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 border border-[#d4a039]/20">
                    {type}
                    <button onClick={() => removeLoanType(type)} className="text-rose-400 hover:text-rose-600">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Departments */}
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest">
                <School className="w-3.5 h-3.5" />
                กลุ่มสาระ/ฝ่ายงาน
              </label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  placeholder="เพิ่มฝ่ายงานใหม่..."
                  className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039]" 
                />
                <button 
                  onClick={addDept}
                  className="bg-[#d4a039] text-white p-2 rounded-xl hover:bg-[#c49029] transition-all"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-1">
                {formData.departments.map(dept => (
                  <span key={dept} className="bg-indigo-50 text-indigo-900 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 border border-indigo-100">
                    {dept}
                    <button onClick={() => removeDept(dept)} className="text-rose-400 hover:text-rose-600">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-gray-50">
          <button 
            onClick={handleSave}
            disabled={loading}
            className="w-full bg-[#1a2744] text-white px-6 py-4 rounded-2xl text-sm font-black hover:bg-[#243456] transition-all shadow-xl shadow-[#1a2744]/20 flex items-center justify-center gap-3 disabled:opacity-50"
          >
            {loading ? <Save className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            บันทึกการตั้งค่าทั้งหมด
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
