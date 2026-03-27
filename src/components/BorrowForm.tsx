import React, { useState, useEffect } from 'react';
import { 
  FilePlus, 
  Save, 
  AlertTriangle,
  Loader,
  Calendar,
  Calculator,
  User,
  MapPin,
  Clock,
  Download,
  Printer
} from 'lucide-react';
import { Loan, SystemSettings } from '../types';
import { format, addDays } from 'date-fns';
import { th } from 'date-fns/locale';
import LoanContractTemplate from './LoanContractTemplate';
// @ts-ignore
import html2pdf from 'html2pdf.js';

interface BorrowFormProps {
  onSubmit: (loan: Omit<Loan, 'id'>) => Promise<void>;
  isBlocked: (borrowerId: string) => boolean;
  settings: SystemSettings;
}

const BorrowForm: React.FC<BorrowFormProps> = ({ onSubmit, isBlocked, settings }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    borrower_name: '',
    borrower_id: '',
    position: '',
    department: '',
    loan_type: settings.loan_types[0] || '',
    purpose: '',
    event_start_date: format(new Date(), 'yyyy-MM-dd'),
    event_end_date: format(addDays(new Date(), 1), 'yyyy-MM-dd'),
    expense_snacks: 0,
    snacks_meals: 0,
    snacks_rate: 0,
    snacks_people: 0,
    expense_food: 0,
    food_meals: 0,
    food_rate: 0,
    food_people: 0,
    expense_allowance: 0,
    allowance_days: 0,
    allowance_rate: 0,
    allowance_people: 0,
    expense_transport: 0,
    expense_accommodation: 0,
    accommodation_days: 0,
    accommodation_rate: 0,
    accommodation_rooms: 0,
    expense_others: 0,
    borrow_date: format(new Date(), 'yyyy-MM-dd'),
    fiscal_year: settings.current_fiscal_year || '',
  });

  const [totalAmount, setTotalAmount] = useState(0);
  const [blockedMsg, setBlockedMsg] = useState(false);

  useEffect(() => {
    const snacks = Number(formData.snacks_meals) * Number(formData.snacks_rate) * Number(formData.snacks_people);
    const food = Number(formData.food_meals) * Number(formData.food_rate) * Number(formData.food_people);
    const allowance = Number(formData.allowance_days) * Number(formData.allowance_rate) * Number(formData.allowance_people);
    const accommodation = Number(formData.accommodation_days) * Number(formData.accommodation_rate) * Number(formData.accommodation_rooms);
    
    setFormData(prev => ({
      ...prev,
      expense_snacks: snacks,
      expense_food: food,
      expense_allowance: allowance,
      expense_accommodation: accommodation
    }));

    const total = 
      snacks + 
      food + 
      allowance + 
      Number(formData.expense_transport) + 
      accommodation + 
      Number(formData.expense_others);
    setTotalAmount(total);
  }, [
    formData.snacks_meals, formData.snacks_rate, formData.snacks_people,
    formData.food_meals, formData.food_rate, formData.food_people,
    formData.allowance_days, formData.allowance_rate, formData.allowance_people,
    formData.accommodation_days, formData.accommodation_rate, formData.accommodation_rooms,
    formData.expense_transport, 
    formData.expense_others
  ]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (name === 'borrower_id') {
      setBlockedMsg(isBlocked(value));
    }
  };

  const handleExportPDF = () => {
    const element = document.getElementById('pdf-export-form');
    if (!element) return;

    const opt = {
      margin:       0,
      filename:     `ใบยืมเงิน_${formData.borrower_name || 'ไม่ระบุชื่อ'}_${formData.fiscal_year}.pdf`,
      image:        { type: 'jpeg' as const, quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, letterRendering: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' as const },
      pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] as any }
    };

    html2pdf().set(opt).from(element).save();
  };

  const handlePrint = () => {
    // To print only the hidden contract, we can temporarily make it visible and hide the rest,
    // or just use window.print() and rely on CSS print media queries.
    // We will add some print styles to index.css or just use Tailwind's print modifiers.
    // Let's just call window.print() and make sure the form is hidden during print.
    window.print();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBlocked(formData.borrower_id)) {
      alert('ท่านถูกระงับสิทธิ์ยืมเงินเนื่องจากมีรายการค้างชำระเกินกำหนด');
      return;
    }

    if (totalAmount <= 0) {
      alert('กรุณาระบุรายละเอียดค่าใช้จ่าย');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        ...formData,
        expense_snacks: Number(formData.expense_snacks),
        snacks_meals: Number(formData.snacks_meals),
        snacks_rate: Number(formData.snacks_rate),
        snacks_people: Number(formData.snacks_people),
        expense_food: Number(formData.expense_food),
        food_meals: Number(formData.food_meals),
        food_rate: Number(formData.food_rate),
        food_people: Number(formData.food_people),
        expense_allowance: Number(formData.expense_allowance),
        allowance_days: Number(formData.allowance_days),
        allowance_rate: Number(formData.allowance_rate),
        allowance_people: Number(formData.allowance_people),
        expense_transport: Number(formData.expense_transport),
        expense_accommodation: Number(formData.expense_accommodation),
        accommodation_days: Number(formData.accommodation_days),
        accommodation_rate: Number(formData.accommodation_rate),
        accommodation_rooms: Number(formData.accommodation_rooms),
        expense_others: Number(formData.expense_others),
        amount: totalAmount,
        status: 'รออนุมัติ',
        borrow_date: new Date(formData.borrow_date).toISOString(),
        event_start_date: new Date(formData.event_start_date).toISOString(),
        event_end_date: new Date(formData.event_end_date).toISOString(),
      });
      setFormData({
        borrower_name: '',
        borrower_id: '',
        position: '',
        department: '',
        loan_type: settings.loan_types[0] || '',
        purpose: '',
        event_start_date: format(new Date(), 'yyyy-MM-dd'),
        event_end_date: format(addDays(new Date(), 1), 'yyyy-MM-dd'),
        expense_snacks: 0,
        snacks_meals: 0,
        snacks_rate: 0,
        snacks_people: 0,
        expense_food: 0,
        food_meals: 0,
        food_rate: 0,
        food_people: 0,
        expense_allowance: 0,
        allowance_days: 0,
        allowance_rate: 0,
        allowance_people: 0,
        expense_transport: 0,
        expense_accommodation: 0,
        accommodation_days: 0,
        accommodation_rate: 0,
        accommodation_rooms: 0,
        expense_others: 0,
        borrow_date: format(new Date(), 'yyyy-MM-dd'),
        fiscal_year: settings.current_fiscal_year || '',
      });
      alert('บันทึกรายการยืมสำเร็จ');
    } catch (error) {
      console.error(error);
      alert('เกิดข้อผิดพลาด กรุณาลองใหม่');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-[2.5rem] p-6 md:p-10 border border-gray-100 shadow-xl max-w-4xl mx-auto animate-in slide-in-from-bottom-4 duration-500 print:shadow-none print:border-none print:p-0">
      <div className="print:hidden">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-black flex items-center gap-3 text-[#1a2744]">
            <FilePlus className="w-6 h-6 text-[#d4a039]" />
            สัญญายืมเงิน
          </h2>
          <div className="text-right">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">วันที่ยื่น (ระบบรันเอง)</p>
            <p className="text-sm font-bold text-[#1a2744]">{format(new Date(), 'd MMMM yyyy', { locale: th })}</p>
          </div>
        </div>

      {blockedMsg && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 mb-8 text-sm text-rose-600 flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <p className="font-bold">ท่านถูกระงับสิทธิ์ยืมเงินเนื่องจากมีรายการค้างชำระเกินกำหนด</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Borrower Info */}
        <div className="space-y-4">
          <h3 className="text-xs font-black text-[#d4a039] uppercase tracking-[0.2em] flex items-center gap-2">
            <User className="w-3 h-3" /> ข้อมูลผู้ยืม
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">ชื่อ-สกุล <span className="text-rose-500">*</span></label>
              <input 
                name="borrower_name"
                type="text" 
                required 
                value={formData.borrower_name}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all" 
                placeholder="ชื่อ-สกุล" 
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">ตำแหน่ง <span className="text-rose-500">*</span></label>
              <input 
                name="position"
                type="text" 
                required 
                value={formData.position}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all" 
                placeholder="เช่น ครู คศ.1" 
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">กลุ่มสาระ/ฝ่ายงาน <span className="text-rose-500">*</span></label>
              <select 
                name="department"
                required 
                value={formData.department}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all bg-white"
              >
                <option value="">-- เลือกฝ่ายงาน --</option>
                {settings.departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">ประเภทเงิน <span className="text-rose-500">*</span></label>
              <select 
                name="loan_type"
                required 
                value={formData.loan_type}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all bg-white"
              >
                <option value="">-- เลือกประเภท --</option>
                {settings.loan_types.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">ปีงบประมาณ <span className="text-rose-500">*</span></label>
              <input 
                name="fiscal_year"
                type="text" 
                required 
                value={formData.fiscal_year}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all" 
              />
            </div>
          </div>
        </div>

        {/* Section 2: Purpose & Dates */}
        <div className="space-y-4">
          <h3 className="text-xs font-black text-[#d4a039] uppercase tracking-[0.2em] flex items-center gap-2">
            <MapPin className="w-3 h-3" /> วัตถุประสงค์และวันเดินทาง
          </h3>
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">มีความประสงค์ขอยืมเงิน เพื่อเป็นค่าใช้จ่ายเข้าร่วม <span className="text-rose-500">*</span></label>
              <textarea 
                name="purpose"
                required 
                rows={2} 
                value={formData.purpose}
                onChange={handleChange}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all" 
                placeholder="ระบุชื่อโครงการ/กิจกรรม"
              ></textarea>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1">
                  <Clock className="w-3 h-3" /> ตั้งแต่วันที่
                </label>
                <input 
                  name="event_start_date"
                  type="date" 
                  required 
                  value={formData.event_start_date}
                  onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all" 
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1">
                  <Clock className="w-3 h-3" /> ถึงวันที่
                </label>
                <input 
                  name="event_end_date"
                  type="date" 
                  required 
                  value={formData.event_end_date}
                  onChange={handleChange}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all" 
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Expenses */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black text-[#d4a039] uppercase tracking-[0.2em] flex items-center gap-2">
              <Calculator className="w-3 h-3" /> รายละเอียดค่าใช้จ่าย
            </h3>
            <div className="text-right">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-2">รวมทั้งสิ้น</span>
              <span className="text-xl font-black text-[#1a2744]">฿{totalAmount.toLocaleString()}</span>
            </div>
          </div>
          
          <div className="space-y-6 bg-gray-50 p-6 rounded-3xl border border-gray-100">
            {/* Snacks */}
            <div className="space-y-3">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">ค่าอาหารว่างและเครื่องดื่ม (รวม: ฿{formData.expense_snacks.toLocaleString()})</label>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <span className="text-[9px] text-gray-400 font-bold uppercase">จำนวนมื้อ</span>
                  <input name="snacks_meals" type="number" value={formData.snacks_meals} onChange={handleChange} className="w-full bg-white border border-gray-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039]" placeholder="0" />
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] text-gray-400 font-bold uppercase">มื้อละ</span>
                  <input name="snacks_rate" type="number" value={formData.snacks_rate} onChange={handleChange} className="w-full bg-white border border-gray-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039]" placeholder="0" />
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] text-gray-400 font-bold uppercase">จำนวนคน</span>
                  <input name="snacks_people" type="number" value={formData.snacks_people} onChange={handleChange} className="w-full bg-white border border-gray-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039]" placeholder="0" />
                </div>
              </div>
            </div>

            {/* Food */}
            <div className="space-y-3">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">ค่าอาหาร (รวม: ฿{formData.expense_food.toLocaleString()})</label>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <span className="text-[9px] text-gray-400 font-bold uppercase">จำนวนมื้อ</span>
                  <input name="food_meals" type="number" value={formData.food_meals} onChange={handleChange} className="w-full bg-white border border-gray-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039]" placeholder="0" />
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] text-gray-400 font-bold uppercase">มื้อละ</span>
                  <input name="food_rate" type="number" value={formData.food_rate} onChange={handleChange} className="w-full bg-white border border-gray-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039]" placeholder="0" />
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] text-gray-400 font-bold uppercase">จำนวนคน</span>
                  <input name="food_people" type="number" value={formData.food_people} onChange={handleChange} className="w-full bg-white border border-gray-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039]" placeholder="0" />
                </div>
              </div>
            </div>

            {/* Allowance */}
            <div className="space-y-3">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">ค่าเบี้ยเลี้ยง (รวม: ฿{formData.expense_allowance.toLocaleString()})</label>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <span className="text-[9px] text-gray-400 font-bold uppercase">จำนวนวัน</span>
                  <input name="allowance_days" type="number" value={formData.allowance_days} onChange={handleChange} className="w-full bg-white border border-gray-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039]" placeholder="0" />
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] text-gray-400 font-bold uppercase">วันละ</span>
                  <input name="allowance_rate" type="number" value={formData.allowance_rate} onChange={handleChange} className="w-full bg-white border border-gray-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039]" placeholder="0" />
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] text-gray-400 font-bold uppercase">จำนวนคน</span>
                  <input name="allowance_people" type="number" value={formData.allowance_people} onChange={handleChange} className="w-full bg-white border border-gray-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039]" placeholder="0" />
                </div>
              </div>
            </div>

            {/* Accommodation */}
            <div className="space-y-3">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">ค่าเช่าที่พัก (รวม: ฿{formData.expense_accommodation.toLocaleString()})</label>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <span className="text-[9px] text-gray-400 font-bold uppercase">จำนวนวัน</span>
                  <input name="accommodation_days" type="number" value={formData.accommodation_days} onChange={handleChange} className="w-full bg-white border border-gray-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039]" placeholder="0" />
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] text-gray-400 font-bold uppercase">วันละ</span>
                  <input name="accommodation_rate" type="number" value={formData.accommodation_rate} onChange={handleChange} className="w-full bg-white border border-gray-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039]" placeholder="0" />
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] text-gray-400 font-bold uppercase">จำนวนห้อง</span>
                  <input name="accommodation_rooms" type="number" value={formData.accommodation_rooms} onChange={handleChange} className="w-full bg-white border border-gray-100 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039]" placeholder="0" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-200">
              <div className="space-y-1">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">ค่าพาหนะ</label>
                <input 
                  name="expense_transport"
                  type="number" 
                  value={formData.expense_transport}
                  onChange={handleChange}
                  className="w-full bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all" 
                  placeholder="0" 
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">ค่าใช้จ่ายอื่นๆ</label>
                <input 
                  name="expense_others"
                  type="number" 
                  value={formData.expense_others}
                  onChange={handleChange}
                  className="w-full bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all" 
                  placeholder="0" 
                />
              </div>
            </div>
          </div>
        </div>



        <div className="flex flex-col md:flex-row gap-4 pt-6">
          <button 
            type="submit" 
            disabled={loading || blockedMsg !== null}
            className="flex-1 bg-[#1a2744] text-white px-6 py-4 rounded-2xl text-sm font-black hover:bg-[#243456] transition-all shadow-xl shadow-[#1a2744]/20 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            บันทึกรายการยืม
          </button>
          <div className="flex gap-4">
            <button 
              type="button" 
              onClick={handlePrint}
              className="px-6 py-4 bg-[#d4a039] text-white rounded-2xl text-sm font-black hover:bg-[#c49029] transition-all shadow-lg shadow-[#d4a039]/20 flex items-center justify-center gap-2"
            >
              <Printer className="w-5 h-5" />
              พิมพ์สัญญา
            </button>
            <button 
              type="button" 
              onClick={handleExportPDF}
              className="px-6 py-4 bg-emerald-600 text-white rounded-2xl text-sm font-black hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              ดาวน์โหลด PDF
            </button>
            <button 
              type="button" 
              onClick={() => {
                if(window.confirm('ยืนยันการล้างข้อมูลในฟอร์ม?')) {
                  setFormData({
                    borrower_name: '',
                    borrower_id: '',
                    position: '',
                    department: '',
                    loan_type: '',
                    purpose: '',
                    event_start_date: format(new Date(), 'yyyy-MM-dd'),
                    event_end_date: format(addDays(new Date(), 1), 'yyyy-MM-dd'),
                    expense_snacks: 0,
                    snacks_meals: 0,
                    snacks_rate: 0,
                    snacks_people: 0,
                    expense_food: 0,
                    food_meals: 0,
                    food_rate: 0,
                    food_people: 0,
                    expense_allowance: 0,
                    allowance_days: 0,
                    allowance_rate: 0,
                    allowance_people: 0,
                    expense_transport: 0,
                    expense_accommodation: 0,
                    accommodation_days: 0,
                    accommodation_rate: 0,
                    accommodation_rooms: 0,
                    expense_others: 0,
                    borrow_date: format(new Date(), 'yyyy-MM-dd'),
                    fiscal_year: settings.current_fiscal_year,
                  });
                }
              }}
              className="px-6 py-4 border border-gray-200 text-gray-400 rounded-2xl text-sm font-black hover:bg-gray-50 transition-all"
            >
              ล้างฟอร์ม
            </button>
          </div>
        </div>
      </form>
      </div>

      <div className="hidden print:block">
        <LoanContractTemplate 
          loan={{
            ...formData,
            amount: totalAmount,
            status: 'รออนุมัติ',
            borrow_date: new Date(formData.borrow_date).toISOString(),
            event_start_date: new Date(formData.event_start_date).toISOString(),
            event_end_date: new Date(formData.event_end_date).toISOString(),
          } as any} 
          settings={settings} 
          id="pdf-export-form" 
        />
      </div>
    </div>
  );
};

export default BorrowForm;
