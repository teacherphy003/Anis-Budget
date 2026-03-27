import React, { useState, useMemo } from 'react';
import { 
  List, 
  Search, 
  Filter, 
  FileText, 
  Printer, 
  X,
  Landmark,
  Trash2,
  Calendar,
  Eye,
  Download,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { Loan, SystemSettings } from '../types';
import { format, parseISO, differenceInDays, addDays } from 'date-fns';
import { th } from 'date-fns/locale';
import { bahtText, formatThaiDate } from '../lib/utils';
import LoanContractTemplate from './LoanContractTemplate';
// @ts-ignore
import html2pdf from 'html2pdf.js';

interface RecordsProps {
  loans: Loan[];
  onDelete: (id: string) => void;
  onApprove: (id: string, dueDate: string, budgetPlan: string) => void;
  onReject: (id: string, reason: string) => void;
  isAdmin: boolean;
  settings: SystemSettings;
}

const Records: React.FC<RecordsProps> = ({ loans, onDelete, onApprove, onReject, isAdmin, settings }) => {
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [yearFilter, setYearFilter] = useState(settings.current_fiscal_year || '');
  const [search, setSearch] = useState('');
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Approval State
  const [approvalDueDate, setApprovalDueDate] = useState(format(addDays(new Date(), 30), 'yyyy-MM-dd'));
  const [approvalBudgetPlan, setApprovalBudgetPlan] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);

  React.useEffect(() => {
    if (selectedLoan) {
      setApprovalDueDate(format(addDays(new Date(), 30), 'yyyy-MM-dd'));
      setApprovalBudgetPlan('');
      setRejectReason('');
      setShowRejectInput(false);
    }
  }, [selectedLoan]);

  const filteredLoans = useMemo(() => {
    return loans.filter(l => {
      const matchesType = !typeFilter || l.loan_type === typeFilter;
      
      let displayStatus = l.status;
      if (l.status === 'อนุมัติแล้ว' && l.due_date) {
        const days = differenceInDays(parseISO(l.due_date), new Date());
        displayStatus = days < 0 ? 'เลยกำหนด' : 'ค้างชำระ';
      }
      
      const matchesStatus = !statusFilter || displayStatus === statusFilter;
      const loanYear = l.fiscal_year || (l as any).academic_year || '';
      const matchesYear = !yearFilter || loanYear === yearFilter;
      const matchesSearch = !search || 
        l.borrower_name.toLowerCase().includes(search.toLowerCase()) || 
        l.purpose.toLowerCase().includes(search.toLowerCase());
      
      return matchesType && matchesStatus && matchesSearch && matchesYear;
    });
  }, [loans, typeFilter, statusFilter, yearFilter, search]);

  const fiscalYears = useMemo(() => {
    const years = new Set<string>();
    loans.forEach(l => {
      const year = l.fiscal_year || (l as any).academic_year;
      if (year) years.add(year);
    });
    if (settings.current_fiscal_year) {
      years.add(settings.current_fiscal_year);
    }
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [loans, settings.current_fiscal_year]);

  const formatDate = (iso: string) => {
    return format(parseISO(iso), 'd MMM yyyy', { locale: th });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = (loan: Loan) => {
    // If we're exporting from the table, we need to ensure the content is rendered
    // We'll use a temporary hidden div or the existing one if it's the selected loan
    const element = document.getElementById(loan.id === selectedLoan?.id ? 'pdf-content' : `pdf-export-${loan.id}`);
    if (!element) return;

    const opt = {
      margin:       0,
      filename:     `ใบยืมเงิน_${loan.borrower_name}_${loan.fiscal_year}.pdf`,
      image:        { type: 'jpeg' as const, quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, letterRendering: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' as const },
      pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] as any }
    };

    html2pdf().set(opt).from(element).save();
  };

  const handleRowExport = (loan: Loan) => {
    setIsExporting(true);
    // Give React a moment to render the hidden content
    setTimeout(() => {
      handleExportPDF(loan);
      setIsExporting(false);
    }, 100);
  };

  const handleRowPrint = (loan: Loan) => {
    setSelectedLoan(loan);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-[2.5rem] p-6 md:p-8 border border-gray-100 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <h2 className="text-xl font-black flex items-center gap-3 text-[#1a2744]">
            <List className="w-6 h-6 text-[#d4a039]" />
            รายการยืมเงินทั้งหมด
          </h2>
          
            <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="ค้นหาชื่อ หรือวัตถุประสงค์..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all"
              />
            </div>
            <select 
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="bg-gray-50 border border-gray-100 rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all bg-white font-bold"
            >
              <option value="">ทุกปีงบประมาณ</option>
              {fiscalYears.map(year => (
                <option key={year} value={year}>ปีงบประมาณ {year}</option>
              ))}
            </select>
            <select 
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-gray-50 border border-gray-100 rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all bg-white"
            >
              <option value="">ทุกประเภท</option>
              {settings.loan_types.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-gray-50 border border-gray-100 rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#d4a039] transition-all bg-white"
            >
              <option value="">ทุกสถานะ</option>
              <option value="รออนุมัติ">รออนุมัติ</option>
              <option value="ค้างชำระ">ค้างชำระ</option>
              <option value="เลยกำหนด">เลยกำหนด</option>
              <option value="ล้างแล้ว">ล้างแล้ว</option>
              <option value="ไม่อนุมัติ">ไม่อนุมัติ</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto -mx-6 md:mx-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-gray-400 font-black uppercase tracking-widest text-[10px]">
                <th className="px-6 py-4 rounded-l-2xl">ชื่อผู้ยืม</th>
                <th className="px-6 py-4">วัตถุประสงค์ของการยืม</th>
                <th className="px-6 py-4">ประเภท</th>
                <th className="px-6 py-4 text-right">จำนวน</th>
                <th className="px-6 py-4">วันยืม</th>
                <th className="px-6 py-4">กำหนดคืน</th>
                <th className="px-6 py-4">สถานะ</th>
                <th className="px-6 py-4 rounded-r-2xl text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredLoans.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-400 italic">ไม่พบรายการ</td>
                </tr>
              ) : (
                filteredLoans.map((loan) => {
                  let st = loan.status;
                  let stClass = 'bg-gray-100 text-gray-700';
                  
                  if (loan.status === 'รออนุมัติ') {
                    st = 'รออนุมัติ';
                    stClass = 'bg-amber-100 text-amber-700';
                  } else if (loan.status === 'ไม่อนุมัติ') {
                    st = 'ไม่อนุมัติ';
                    stClass = 'bg-rose-100 text-rose-700';
                  } else if (loan.status === 'ล้างแล้ว') {
                    st = 'ล้างแล้ว';
                    stClass = 'bg-emerald-100 text-emerald-700';
                  } else if (loan.status === 'อนุมัติแล้ว' && loan.due_date) {
                    const days = differenceInDays(parseISO(loan.due_date), new Date());
                    st = days < 0 ? 'เลยกำหนด' : 'ค้างชำระ';
                    stClass = days < 0 ? 'bg-rose-100 text-rose-700' : 'bg-blue-100 text-blue-700';
                  }
                  
                  return (
                    <tr key={loan.id} className="hover:bg-gray-50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="font-bold text-[#1a2744]">{loan.borrower_name}</div>
                      </td>
                      <td className="px-6 py-4 text-gray-500 max-w-[200px] truncate" title={loan.purpose}>
                        {loan.purpose}
                      </td>
                      <td className="px-6 py-4 text-gray-500">{loan.loan_type}</td>
                      <td className="px-6 py-4 text-right font-black text-[#1a2744]">฿{loan.amount.toLocaleString()}</td>
                      <td className="px-6 py-4 text-gray-500">{formatDate(loan.borrow_date)}</td>
                      <td className="px-6 py-4 text-gray-500">{loan.due_date ? formatDate(loan.due_date) : '-'}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${stClass}`}>
                          {st}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button 
                            onClick={() => setSelectedLoan(loan)}
                            className="text-[#d4a039] hover:text-[#1a2744] transition-colors p-2 rounded-xl hover:bg-white shadow-sm"
                            title="ดูรายละเอียด"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => handleRowPrint(loan)}
                            className="text-blue-500 hover:text-blue-700 transition-colors p-2 rounded-xl hover:bg-white shadow-sm"
                            title="พิมพ์"
                          >
                            <Printer className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => handleRowExport(loan)}
                            className="text-emerald-500 hover:text-emerald-700 transition-colors p-2 rounded-xl hover:bg-white shadow-sm"
                            title="ดาวน์โหลด PDF"
                          >
                            <Download className="w-5 h-5" />
                          </button>
                          {isAdmin && (
                            <button 
                              onClick={() => onDelete(loan.id!)}
                              className="text-rose-400 hover:text-rose-600 transition-colors p-2 rounded-xl hover:bg-white shadow-sm"
                              title="ลบรายการ"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedLoan && (
        <div className="fixed inset-0 bg-[#1a2744]/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] max-w-2xl w-full shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-between p-6 md:p-8 border-b border-gray-100 no-print">
              <h3 className="text-xl font-black text-[#1a2744]">ใบยืมเงิน</h3>
              <div className="flex gap-3">
                <button 
                  onClick={() => selectedLoan && handleExportPDF(selectedLoan)}
                  className="bg-emerald-600 text-white px-5 py-2.5 rounded-2xl text-sm font-black flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20"
                >
                  <Download className="w-4 h-4" /> ดาวน์โหลด PDF
                </button>
                <button 
                  onClick={handlePrint}
                  className="bg-[#d4a039] text-white px-5 py-2.5 rounded-2xl text-sm font-black flex items-center gap-2 hover:bg-[#c49029] transition-all shadow-lg shadow-[#d4a039]/20"
                >
                  <Printer className="w-4 h-4" /> พิมพ์
                </button>
                <button 
                  onClick={() => setSelectedLoan(null)}
                  className="text-gray-400 hover:text-gray-600 p-2"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div id="pdf-content" className="p-0 bg-white overflow-y-auto max-h-[80vh] print:max-h-none">
              {/* Approval UI for Admins */}
              {isAdmin && selectedLoan.status === 'รออนุมัติ' && (
                <div className="mx-6 md:mx-8 mt-6 p-6 bg-amber-50 rounded-3xl border border-amber-100 no-print">
                  <h4 className="text-lg font-black text-amber-900 mb-4 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    การอนุมัติรายการ (สำหรับเจ้าหน้าที่การเงิน)
                  </h4>
                  
                  {!showRejectInput ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-amber-700 uppercase tracking-widest">กำหนดคืนเงิน</label>
                          <input 
                            type="date"
                            value={approvalDueDate}
                            onChange={(e) => setApprovalDueDate(e.target.value)}
                            className="w-full bg-white border border-amber-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-black text-amber-700 uppercase tracking-widest">แผนงบประมาณ</label>
                          <input 
                            type="text"
                            placeholder="ระบุแผนงบประมาณ..."
                            value={approvalBudgetPlan}
                            onChange={(e) => setApprovalBudgetPlan(e.target.value)}
                            className="w-full bg-white border border-amber-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <button 
                          onClick={() => {
                            onApprove(selectedLoan.id!, approvalDueDate, approvalBudgetPlan);
                            setSelectedLoan(null);
                          }}
                          className="flex-1 bg-emerald-600 text-white py-3 rounded-2xl text-sm font-black hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20"
                        >
                          อนุมัติรายการ
                        </button>
                        <button 
                          onClick={() => setShowRejectInput(true)}
                          className="flex-1 bg-rose-500 text-white py-3 rounded-2xl text-sm font-black hover:bg-rose-600 transition-all shadow-lg shadow-rose-500/20"
                        >
                          ไม่อนุมัติ
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <label className="block text-[10px] font-black text-rose-700 uppercase tracking-widest">เหตุผลที่ไม่พบอนุมัติ</label>
                        <textarea 
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="ระบุเหตุผล..."
                          className="w-full bg-white border border-rose-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                          rows={3}
                        />
                      </div>
                      <div className="flex gap-3">
                        <button 
                          onClick={() => {
                            onReject(selectedLoan.id!, rejectReason);
                            setSelectedLoan(null);
                          }}
                          className="flex-1 bg-rose-500 text-white py-3 rounded-2xl text-sm font-black hover:bg-rose-600 transition-all shadow-lg shadow-rose-500/20"
                        >
                          ยืนยันไม่อนุมัติ
                        </button>
                        <button 
                          onClick={() => setShowRejectInput(false)}
                          className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-2xl text-sm font-black hover:bg-gray-200 transition-all"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Status Banner for Non-Admins or Post-Approval */}
              {selectedLoan.status === 'ไม่อนุมัติ' && (
                <div className="mx-6 md:mx-8 mt-6 p-6 bg-rose-50 rounded-3xl border border-rose-100 no-print">
                  <h4 className="text-lg font-black text-rose-900 mb-2 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    รายการนี้ไม่ได้รับการอนุมัติ
                  </h4>
                  <p className="text-rose-700 text-sm font-medium">เหตุผล: {selectedLoan.reject_reason || 'ไม่ได้ระบุเหตุผล'}</p>
                </div>
              )}

              <LoanContractTemplate loan={selectedLoan} settings={settings} id="pdf-content" />
            </div>
          </div>
        </div>
      )}
      {/* Hidden Export Container */}
      <div className="hidden">
        {loans.map(loan => (
          <LoanContractTemplate key={`export-${loan.id}`} loan={loan} settings={settings} id={`pdf-export-${loan.id}`} />
        ))}
      </div>
    </div>
  );
};

export default Records;

