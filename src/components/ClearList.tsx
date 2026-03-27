import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  Check, 
  AlertTriangle,
  Clock,
  Printer,
  Download,
  X,
  Plus
} from 'lucide-react';
import { Loan, SystemSettings, ReturnRecord } from '../types';
import { format, parseISO, differenceInDays } from 'date-fns';
import { th } from 'date-fns/locale';
import ReturnRecordTemplate from './ReturnRecordTemplate';
// @ts-ignore
import html2pdf from 'html2pdf.js';

interface ClearListProps {
  loans: Loan[];
  onClear: (id: string) => Promise<void>;
  onAddRecord: (id: string, record: Omit<ReturnRecord, 'id'>) => Promise<void>;
  settings: SystemSettings;
}

const ClearList: React.FC<ClearListProps> = ({ loans, onClear, onAddRecord, settings }) => {
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [newRecord, setNewRecord] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    item: 'เงินสด',
    amount: '',
    balance: '',
    receipt_no: ''
  });

  // Sync selectedLoan with loans array to reflect newly added records
  useEffect(() => {
    if (selectedLoan) {
      const updated = loans.find(l => l.id === selectedLoan.id);
      if (updated) {
        setSelectedLoan(updated);
      }
    }
  }, [loans, selectedLoan?.id]);

  const pendingLoans = loans.filter(l => l.status === 'อนุมัติแล้ว');

  const handleSaveRecord = async () => {
    if (!selectedLoan || newRecord.amount === '' || newRecord.balance === '') return;
    
    await onAddRecord(selectedLoan.id, {
      date: new Date(newRecord.date).toISOString(),
      item: newRecord.item,
      amount: Number(newRecord.amount),
      balance: Number(newRecord.balance),
      receipt_no: newRecord.receipt_no
    });

    setNewRecord({
      ...newRecord,
      amount: '',
      balance: '',
      receipt_no: ''
    });
  };

  const formatDate = (iso: string | undefined) => {
    if (!iso) return '-';
    try {
      return format(parseISO(iso), 'd MMM yyyy', { locale: th });
    } catch (e) {
      return '-';
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    if (!selectedLoan) return;
    const element = document.getElementById('return-record-template');
    if (!element) return;

    const opt = {
      margin:       0,
      filename:     `รายการส่งใช้เงิน_${selectedLoan.borrower_name || 'ไม่ระบุชื่อ'}.pdf`,
      image:        { type: 'jpeg' as const, quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, letterRendering: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' as const },
      pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] as any }
    };

    html2pdf().set(opt).from(element).save();
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-[2.5rem] p-6 md:p-8 border border-gray-100 shadow-sm">
        <h2 className="text-xl font-black mb-8 flex items-center gap-3 text-emerald-600">
          <CheckCircle className="w-6 h-6" />
          รายการส่งใช้เงิน
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pendingLoans.length === 0 ? (
            <p className="text-gray-400 italic text-sm py-12 text-center col-span-full">ไม่มีรายการที่อนุมัติแล้วและยังไม่ได้ล้าง</p>
          ) : (
            pendingLoans.map((loan) => {
              const days = loan.due_date ? differenceInDays(parseISO(loan.due_date), new Date()) : 0;
              const isOverdue = loan.due_date ? days < 0 : false;
              
              return (
                <div 
                  key={loan.id} 
                  className={`flex flex-col justify-between gap-4 bg-white rounded-[2rem] p-6 border-2 transition-all duration-300 hover:shadow-xl group ${
                    isOverdue ? 'border-rose-100 bg-rose-50/10' : 'border-gray-50'
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-black text-[#1a2744] text-lg truncate">{loan.borrower_name}</span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-0.5 rounded-full">{loan.borrower_id}</span>
                      </div>
                      <div className="text-xs text-gray-400 font-bold uppercase tracking-widest flex items-center gap-2 mb-3">
                        {loan.loan_type}
                        <span className="w-1 h-1 rounded-full bg-gray-200" />
                        ฿{loan.amount.toLocaleString()}
                      </div>
                      
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <Clock className="w-3.5 h-3.5 text-gray-300" />
                        <span className="text-gray-400">กำหนดคืน:</span>
                        <span className={isOverdue ? 'text-rose-600' : 'text-[#1a2744]'}>{formatDate(loan.due_date)}</span>
                      </div>
                    </div>
                    
                    {isOverdue && (
                      <div className="bg-rose-100 text-rose-600 p-2 rounded-2xl animate-pulse">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                    )}
                  </div>

                  {isOverdue && (
                    <div className="text-[10px] font-black uppercase tracking-widest text-rose-600 bg-rose-100/50 px-3 py-1 rounded-full inline-block w-fit">
                      เลยกำหนด {Math.abs(days)} วัน
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <button 
                      onClick={() => setSelectedLoan(loan)}
                      className="w-full bg-white text-emerald-600 border-2 border-emerald-600 px-4 py-3 rounded-2xl text-sm font-black hover:bg-emerald-50 transition-all flex items-center justify-center gap-2"
                    >
                      <Printer className="w-4 h-4" />
                      พิมพ์แบบฟอร์ม
                    </button>
                    <button 
                      onClick={() => onClear(loan.id)}
                      className="w-full bg-emerald-600 text-white px-4 py-3 rounded-2xl text-sm font-black hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2"
                    >
                      <Check className="w-4 h-4" />
                      บันทึกส่งใช้ครบ
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {selectedLoan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-xl font-black text-[#1a2744] flex items-center gap-3">
                <Printer className="w-6 h-6 text-emerald-600" />
                พิมพ์รายการส่งใช้เงิน
              </h3>
              <button 
                onClick={() => setSelectedLoan(null)}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <div className="bg-gray-50 p-4 px-6 border-b border-gray-200 no-print">
              <div className="flex flex-col md:flex-row gap-3 items-end">
                <div className="flex-1 w-full">
                  <label className="block text-xs font-bold text-gray-500 mb-1">วันที่</label>
                  <input 
                    type="date" 
                    value={newRecord.date}
                    onChange={(e) => setNewRecord({...newRecord, date: e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:border-emerald-500 focus:ring-0 outline-none"
                  />
                </div>
                <div className="flex-1 w-full">
                  <label className="block text-xs font-bold text-gray-500 mb-1">รายการส่งใช้</label>
                  <input 
                    type="text" 
                    value={newRecord.item}
                    onChange={(e) => setNewRecord({...newRecord, item: e.target.value})}
                    placeholder="เงินสด/ใบสำคัญ"
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:border-emerald-500 focus:ring-0 outline-none"
                  />
                </div>
                <div className="flex-1 w-full">
                  <label className="block text-xs font-bold text-gray-500 mb-1">จำนวนเงิน</label>
                  <input 
                    type="number" 
                    value={newRecord.amount}
                    onChange={(e) => setNewRecord({...newRecord, amount: e.target.value})}
                    placeholder="0.00"
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:border-emerald-500 focus:ring-0 outline-none"
                  />
                </div>
                <div className="flex-1 w-full">
                  <label className="block text-xs font-bold text-gray-500 mb-1">คงค้าง</label>
                  <input 
                    type="number" 
                    value={newRecord.balance}
                    onChange={(e) => setNewRecord({...newRecord, balance: e.target.value})}
                    placeholder="0.00"
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:border-emerald-500 focus:ring-0 outline-none"
                  />
                </div>
                <div className="flex-1 w-full">
                  <label className="block text-xs font-bold text-gray-500 mb-1">ใบรับเลขที่</label>
                  <input 
                    type="text" 
                    value={newRecord.receipt_no}
                    onChange={(e) => setNewRecord({...newRecord, receipt_no: e.target.value})}
                    placeholder="ระบุเลขที่"
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:border-emerald-500 focus:ring-0 outline-none"
                  />
                </div>
                <button
                  onClick={handleSaveRecord}
                  disabled={newRecord.amount === '' || newRecord.balance === ''}
                  className="bg-[#1a2744] text-white px-4 py-2.5 rounded-xl font-bold hover:bg-[#2a3b61] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 h-[42px] whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  เพิ่มรายการ
                </button>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto bg-gray-100 flex-1 flex justify-center">
              <div className="shadow-lg bg-white">
                <ReturnRecordTemplate loan={selectedLoan} settings={settings} />
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-100 bg-white flex flex-col sm:flex-row justify-between items-center gap-4">
              <button
                onClick={() => setSelectedLoan(null)}
                className="px-6 py-3 border-2 border-gray-200 text-gray-500 rounded-2xl font-bold hover:bg-gray-50 transition-all w-full sm:w-auto"
              >
                ปิด
              </button>
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <button
                  onClick={handleDownloadPDF}
                  className="px-6 py-3 bg-white border-2 border-emerald-600 text-emerald-600 rounded-2xl font-bold hover:bg-emerald-50 transition-all flex items-center justify-center gap-2"
                >
                  <Download className="w-5 h-5" />
                  ดาวน์โหลด PDF
                </button>
                <button
                  onClick={handlePrint}
                  className="px-6 py-3 bg-white border-2 border-emerald-600 text-emerald-600 rounded-2xl font-bold hover:bg-emerald-50 transition-all flex items-center justify-center gap-2"
                >
                  <Printer className="w-5 h-5" />
                  พิมพ์เอกสาร
                </button>
                <button
                  onClick={() => {
                    onClear(selectedLoan.id);
                    setSelectedLoan(null);
                  }}
                  className="px-6 py-3 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5" />
                  บันทึกส่งใช้ครบ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClearList;
