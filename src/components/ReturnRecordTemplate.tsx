import React from 'react';
import { Loan, SystemSettings } from '../types';
import { formatThaiDate, bahtText } from '../lib/utils';

interface ReturnRecordTemplateProps {
  loan: Loan | null;
  settings: SystemSettings;
  id?: string;
}

const ReturnRecordTemplate: React.FC<ReturnRecordTemplateProps> = ({ loan, settings, id = 'return-record-template' }) => {
  const records = loan?.return_records || [];
  const emptyRowsCount = Math.max(0, 10 - records.length);
  const emptyRows = Array.from({ length: emptyRowsCount }).map((_, i) => i + 1);

  return (
    <div 
      id={id} 
      className="bg-white p-8 font-thai text-black w-[210mm] min-h-[297mm] mx-auto"
      style={{ 
        fontFamily: '"Sarabun", "TH Sarabun PSK", sans-serif',
        fontSize: '16pt',
        lineHeight: '1.5',
        color: 'black'
      }}
    >
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold mb-2">รายการส่งใช้เงิน</h1>
      </div>

      <table className="w-full border-collapse border border-black text-center text-sm">
        <thead>
          <tr>
            <th className="border border-black p-2 w-12" rowSpan={2}>ครั้งที่</th>
            <th className="border border-black p-2 w-28" rowSpan={2}>วัน เดือน ปี</th>
            <th className="border border-black p-2" colSpan={3}>รายการส่งใช้</th>
            <th className="border border-black p-2 w-32" rowSpan={2}>ลายมือชื่อ<br/>ผู้รับเงิน</th>
            <th className="border border-black p-2 w-24" rowSpan={2}>ใบรับเลขที่</th>
          </tr>
          <tr>
            <th className="border border-black p-2 w-32">เงินสด หรือใบสำคัญ</th>
            <th className="border border-black p-2 w-24">จำนวนเงิน</th>
            <th className="border border-black p-2 w-24">คงค้าง</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record, index) => (
            <tr key={record.id} className="h-12">
              <td className="border border-black p-2">{index + 1}</td>
              <td className="border border-black p-2">{formatThaiDate(record.date)}</td>
              <td className="border border-black p-2">{record.item}</td>
              <td className="border border-black p-2">{record.amount.toLocaleString()}</td>
              <td className="border border-black p-2">{record.balance.toLocaleString()}</td>
              <td className="border border-black p-2 bg-gray-100"></td>
              <td className="border border-black p-2">{record.receipt_no}</td>
            </tr>
          ))}
          {emptyRows.map((num) => (
            <tr key={`empty-${num}`} className="h-12">
              <td className="border border-black p-2">{records.length + num}</td>
              <td className="border border-black p-2"></td>
              <td className="border border-black p-2"></td>
              <td className="border border-black p-2"></td>
              <td className="border border-black p-2"></td>
              <td className="border border-black p-2 bg-gray-100"></td>
              <td className="border border-black p-2"></td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-12 text-sm">
        <p className="mb-4"><strong>หมายเหตุ:</strong></p>
        <ol className="list-decimal pl-6 space-y-2">
          <li>ให้ผู้ยืมส่งใช้เงินยืมภายในกำหนดเวลาตามสัญญา</li>
          <li>กรณีส่งใช้เป็นใบสำคัญ ให้ระบุจำนวนเงินตามใบสำคัญที่ถูกต้องและครบถ้วน</li>
          <li>เจ้าหน้าที่ผู้รับเงินต้องลงลายมือชื่อและออกใบเสร็จรับเงินทุกครั้งที่มีการรับเงินสด</li>
        </ol>
      </div>
    </div>
  );
};

export default ReturnRecordTemplate;
