import React from 'react';
import { 
  FileText, 
  Clock, 
  AlertTriangle, 
  CheckCircle,
  AlertCircle,
  UserX
} from 'lucide-react';
import { Loan } from '../types';
import { differenceInDays, parseISO } from 'date-fns';

interface DashboardProps {
  loans: Loan[];
}

const Dashboard: React.FC<DashboardProps> = ({ loans }) => {
  const total = loans.length;
  const cleared = loans.filter(l => l.status === 'ล้างแล้ว').length;
  const pending = loans.filter(l => l.status === 'รออนุมัติ').length;
  const overdue = loans.filter(l => l.status === 'อนุมัติแล้ว' && l.due_date && differenceInDays(new Date(), parseISO(l.due_date)) > 0).length;
  const active = loans.filter(l => l.status === 'อนุมัติแล้ว' && (!l.due_date || differenceInDays(new Date(), parseISO(l.due_date)) <= 0)).length;

  const stats = [
    { label: 'ยืมทั้งหมด', value: total, icon: FileText, color: 'text-[#1a2744]', bg: 'bg-white' },
    { label: 'รออนุมัติ', value: pending, icon: Clock, color: 'text-amber-500', bg: 'bg-white' },
    { label: 'เลยกำหนด', value: overdue, icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-white' },
    { label: 'ล้างแล้ว', value: cleared, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-white' },
  ];

  const urgentLoans = loans
    .filter(l => l.status === 'อนุมัติแล้ว' && l.due_date)
    .sort((a, b) => differenceInDays(parseISO(a!.due_date!), new Date()) - differenceInDays(parseISO(b!.due_date!), new Date()))
    .slice(0, 5);

  const blockedUsers = Array.from(new Set(
    loans
      .filter(l => l.status === 'อนุมัติแล้ว' && l.due_date && differenceInDays(new Date(), parseISO(l.due_date)) > 0)
      .map(l => JSON.stringify({ id: l.borrower_id, name: l.borrower_name }))
  )).map(s => JSON.parse(s as string) as { id: string, name: string });

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div 
            key={index} 
            className={`${stat.bg} rounded-3xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 group`}
          >
            <div className="flex items-center gap-2 text-gray-400 text-[10px] uppercase tracking-widest font-bold mb-2">
              <stat.icon className="w-3.5 h-3.5" />
              {stat.label}
            </div>
            <div className={`text-3xl font-black ${stat.color} group-hover:scale-110 transition-transform origin-left`}>
              {stat.value.toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      {/* Urgent List */}
      <div className="bg-white rounded-[2.5rem] p-6 md:p-8 border border-gray-100 shadow-sm">
        <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600" />
          รายการใกล้ครบกำหนด / เลยกำหนด
        </h3>
        <div className="space-y-3">
          {urgentLoans.length === 0 ? (
            <p className="text-gray-400 italic text-sm py-4 text-center">ไม่มีรายการ</p>
          ) : (
            urgentLoans.map((loan) => {
              const days = differenceInDays(parseISO(loan.due_date!), new Date());
              const color = days < 0 ? 'text-rose-600' : days <= 3 ? 'text-amber-600' : 'text-[#1a2744]';
              const label = days < 0 ? `เลยกำหนด ${Math.abs(days)} วัน` : days === 0 ? 'ครบกำหนดวันนี้' : `อีก ${days} วัน`;
              
              return (
                <div key={loan.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#faf6ed]/50 rounded-2xl px-4 py-3 border border-[#faf6ed]">
                  <div className="text-sm">
                    <span className="font-bold text-[#1a2744]">{loan.borrower_name}</span>
                    <span className="text-gray-300 mx-2">|</span>
                    <span className="text-gray-500">{loan.loan_type}</span>
                    <span className="text-gray-300 mx-2">|</span>
                    <span className="font-bold text-[#d4a039]">฿{loan.amount.toLocaleString()}</span>
                  </div>
                  <span className={`${color} font-black text-xs bg-white px-3 py-1 rounded-full shadow-sm`}>
                    {label}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Blocked List */}
      <div className="bg-white rounded-[2.5rem] p-6 md:p-8 border border-gray-100 shadow-sm">
        <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
          <UserX className="w-5 h-5 text-rose-600" />
          รายชื่อครูที่ถูกระงับสิทธิ์ยืม
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {blockedUsers.length === 0 ? (
            <p className="text-gray-400 italic text-sm py-4 text-center col-span-full">ไม่มีรายการ</p>
          ) : (
            blockedUsers.map((user) => (
              <div key={user.id} className="flex items-center gap-3 bg-rose-50 rounded-2xl px-4 py-3 border border-rose-100">
                <div className="w-8 h-8 rounded-full bg-rose-200 flex items-center justify-center text-rose-600">
                  <UserX className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-rose-900 leading-none">{user.name}</p>
                  <p className="text-[10px] text-rose-400 mt-1 font-bold uppercase tracking-wider">{user.id}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
