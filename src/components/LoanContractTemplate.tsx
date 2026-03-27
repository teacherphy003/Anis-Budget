import React from 'react';
import { Loan, SystemSettings } from '../types';
import { formatThaiDate, bahtText } from '../lib/utils';

interface LoanContractTemplateProps {
  loan: Loan | Omit<Loan, 'id'>;
  settings: SystemSettings;
  id?: string;
}

const LoanContractTemplate: React.FC<LoanContractTemplateProps> = ({ loan, settings, id }) => {
  return (
    <div id={id} className="p-[1.5cm] min-h-[29.7cm] relative text-[#000] font-serif bg-white">
      {/* Page 1: บันทึกข้อความ */}
      <div className="page-break">
        <div className="flex justify-start mb-4">
          <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Garuda_Emb_of_Thailand_%28Phra_Krut_Pha%29.svg/1200px-Garuda_Emb_of_Thailand_%28Phra_Krut_Pha%29.svg.png" alt="Garuda" className="w-16 h-16 object-contain" referrerPolicy="no-referrer" />
        </div>
        <h1 className="text-2xl font-bold text-center mb-8">บันทึกข้อความ</h1>
        
        <div className="space-y-2 mb-6">
          <div className="flex">
            <span className="font-bold shrink-0">ส่วนราชการ</span>
            <span className="border-b border-dotted border-black flex-1 ml-2">{settings.school_name}</span>
          </div>
          <div className="flex justify-between">
            <div className="flex flex-1">
              <span className="font-bold shrink-0">ที่</span>
              <span className="border-b border-dotted border-black flex-1 ml-2">&nbsp;</span>
            </div>
            <div className="flex flex-1 ml-4">
              <span className="font-bold shrink-0">วันที่</span>
              <span className="border-b border-dotted border-black flex-1 ml-2">{formatThaiDate(loan.borrow_date)}</span>
            </div>
          </div>
          <div className="flex">
            <span className="font-bold shrink-0">เรื่อง</span>
            <span className="border-b border-dotted border-black flex-1 ml-2">ยืมเงินเพื่อปฏิบัติราชการ</span>
          </div>
        </div>

        <div className="space-y-4 text-justify leading-relaxed">
          <p><span className="font-bold">เรียน</span> ผู้อำนวยการ{settings.school_name}</p>
          
          <p className="indent-12">
            ข้าพเจ้า <span className="border-b border-dotted border-black inline-block min-w-[200px] text-center">{loan.borrower_name}</span> ตำแหน่ง <span className="border-b border-dotted border-black inline-block min-w-[150px] text-center">{loan.position || '-'}</span> สังกัด <span className="border-b border-dotted border-black inline-block min-w-[200px] text-center">{loan.department}</span> {settings.school_name} สังกัด สำนักงานเขตพื้นที่การศึกษามัธยมศึกษายะลา มีความประสงค์ขอยืมเงิน ( ) เงินราชการ ( ) เงินทดรองราชการ เพื่อเป็นค่าใช้จ่ายในการเข้าร่วม <span className="border-b border-dotted border-black inline-block min-w-[300px]">{loan.purpose}</span> ระหว่างวันที่ <span className="border-b border-dotted border-black inline-block min-w-[120px] text-center">{loan.event_start_date ? formatThaiDate(loan.event_start_date) : '-'}</span> ถึงวันที่ <span className="border-b border-dotted border-black inline-block min-w-[120px] text-center">{loan.event_end_date ? formatThaiDate(loan.event_end_date) : '-'}</span> มีรายละเอียดค่าใช้จ่าย ดังนี้
          </p>

          <div className="pl-8 space-y-1">
            <p>1. ค่าอาหารว่างและเครื่องดื่ม จำนวน <span className="border-b border-dotted border-black inline-block min-w-[40px] text-center">{loan.snacks_meals || '&nbsp;'}</span> มื้อๆ ละ <span className="border-b border-dotted border-black inline-block min-w-[40px] text-center">{loan.snacks_rate || '&nbsp;'}</span> บาท จำนวน <span className="border-b border-dotted border-black inline-block min-w-[40px] text-center">{loan.snacks_people || '&nbsp;'}</span> คน เป็นเงิน <span className="border-b border-dotted border-black inline-block min-w-[80px] text-right">{(loan.expense_snacks || 0).toLocaleString()}</span> บาท</p>
            <p>2. ค่าอาหาร จำนวน <span className="border-b border-dotted border-black inline-block min-w-[40px] text-center">{loan.food_meals || '&nbsp;'}</span> มื้อๆ ละ <span className="border-b border-dotted border-black inline-block min-w-[40px] text-center">{loan.food_rate || '&nbsp;'}</span> บาท จำนวน <span className="border-b border-dotted border-black inline-block min-w-[40px] text-center">{loan.food_people || '&nbsp;'}</span> คน เป็นเงิน <span className="border-b border-dotted border-black inline-block min-w-[80px] text-right">{(loan.expense_food || 0).toLocaleString()}</span> บาท</p>
            <p>3. ค่าเบี้ยเลี้ยง จำนวน <span className="border-b border-dotted border-black inline-block min-w-[40px] text-center">{loan.allowance_days || '&nbsp;'}</span> วันๆ ละ <span className="border-b border-dotted border-black inline-block min-w-[40px] text-center">{loan.allowance_rate || '&nbsp;'}</span> บาท จำนวน <span className="border-b border-dotted border-black inline-block min-w-[40px] text-center">{loan.allowance_people || '&nbsp;'}</span> คน เป็นเงิน <span className="border-b border-dotted border-black inline-block min-w-[80px] text-right">{(loan.expense_allowance || 0).toLocaleString()}</span> บาท</p>
            <p>4. ค่าเช่าที่พัก จำนวน <span className="border-b border-dotted border-black inline-block min-w-[40px] text-center">{loan.accommodation_days || '&nbsp;'}</span> วันๆ ละ <span className="border-b border-dotted border-black inline-block min-w-[40px] text-center">{loan.accommodation_rate || '&nbsp;'}</span> บาท จำนวน <span className="border-b border-dotted border-black inline-block min-w-[40px] text-center">{loan.accommodation_rooms || '&nbsp;'}</span> ห้อง เป็นเงิน <span className="border-b border-dotted border-black inline-block min-w-[80px] text-right">{(loan.expense_accommodation || 0).toLocaleString()}</span> บาท</p>
            <p>5. ค่าพาหนะ เป็นเงิน <span className="border-b border-dotted border-black inline-block min-w-[80px] text-right">{(loan.expense_transport || 0).toLocaleString()}</span> บาท</p>
            <p>6. ค่าใช้จ่ายอื่น ๆ (ระบุ) <span className="border-b border-dotted border-black inline-block min-w-[200px]">&nbsp;</span> เป็นเงิน <span className="border-b border-dotted border-black inline-block min-w-[80px] text-right">{(loan.expense_others || 0).toLocaleString()}</span> บาท</p>
          </div>

          <div className="flex justify-end">
            <p className="font-bold">รวม <span className="border-b border-dotted border-black inline-block min-w-[100px] text-right font-black">{loan.amount.toLocaleString()}</span> บาท</p>
          </div>

          <p className="indent-12">จึงเรียนมาเพื่อโปรดพิจารณาอนุมัติ</p>

          <div className="grid grid-cols-2 gap-8 mt-12">
            <div className="text-center space-y-8">
              <div className="space-y-2">
                <p>(ลงชื่อ)...................................................... ผู้ยืม</p>
                <p>( {loan.borrower_name} )</p>
              </div>
              <div className="space-y-2">
                <p>(ลงชื่อ)...................................................... หัวหน้ากลุ่ม</p>
                <p>(......................................................)</p>
              </div>
            </div>
            <div className="space-y-4">
              <p>เห็นควรให้ยืมเงินจากแผนงบประมาณ <span className="border-b border-dotted border-black inline-block min-w-[150px]">{loan.budget_plan || '&nbsp;'}</span></p>
              <p>ผลผลิต <span className="border-b border-dotted border-black inline-block min-w-[150px]">&nbsp;</span> หมวด <span className="border-b border-dotted border-black inline-block min-w-[100px]">&nbsp;</span></p>
              <div className="text-center mt-8 space-y-8">
                <div className="space-y-2">
                  <p>(ลงชื่อ)...................................................... เจ้าหน้าที่การเงิน</p>
                  <p>(......................................................)</p>
                </div>
                <div className="space-y-2">
                  <p>(ลงชื่อ)...................................................... ผู้อำนวยการโรงเรียน</p>
                  <p>(นายพนา อรัญภาค)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Page 2: สัญญาการยืมเงิน (แบบ 8500) */}
      <div className="mt-8 pt-8 border-t-2 border-dashed border-gray-200 print:border-t-0 print:mt-0 print:pt-0 page-break">
        <div className="flex justify-end mb-2">
          <p className="text-sm font-bold">แบบ 8500</p>
        </div>
        <div className="border border-black p-4 mb-4">
          <div className="flex justify-between items-start">
            <div className="text-center flex-1">
              <h2 className="text-xl font-bold">สัญญาการยืมเงิน</h2>
              <p className="text-sm">ยื่นต่อ ผู้อำนวยการ{settings.school_name}</p>
            </div>
            <div className="w-48 space-y-1 text-sm">
              <p>เลขที่ <span className="border-b border-dotted border-black inline-block min-w-[80px]">&nbsp;</span> / <span className="border-b border-dotted border-black inline-block min-w-[40px]">&nbsp;</span></p>
              <p>วันครบกำหนด <span className="border-b border-dotted border-black inline-block min-w-[100px]">{loan.due_date ? formatThaiDate(loan.due_date) : '-'}</span></p>
            </div>
          </div>
        </div>

        <div className="space-y-4 text-sm leading-relaxed">
          <p>
            ข้าพเจ้า <span className="border-b border-dotted border-black inline-block min-w-[200px] text-center">{loan.borrower_name}</span> ตำแหน่ง <span className="border-b border-dotted border-black inline-block min-w-[150px] text-center">{loan.position || '-'}</span>
            สังกัด สำนักงานเขตพื้นที่การศึกษามัธยมศึกษายะลา มีความประสงค์ขอยืมเงินจาก {settings.school_name} เพื่อเป็นค่าใช้จ่ายในการเข้าร่วม <span className="border-b border-dotted border-black inline-block min-w-[300px]">{loan.purpose}</span>
            ระหว่างวันที่ <span className="border-b border-dotted border-black inline-block min-w-[120px] text-center">{loan.event_start_date ? formatThaiDate(loan.event_start_date) : '-'}</span> ถึงวันที่ <span className="border-b border-dotted border-black inline-block min-w-[120px] text-center">{loan.event_end_date ? formatThaiDate(loan.event_end_date) : '-'}</span> ดังรายละเอียดต่อไปนี้
          </p>

          <table className="w-full border-collapse border border-black">
            <thead>
              <tr>
                <th className="border border-black p-2 text-center">รายการ</th>
                <th className="border border-black p-2 text-center w-32">จำนวนเงิน</th>
                <th className="border border-black p-2 text-center w-16">หมายเหตุ</th>
              </tr>
            </thead>
            <tbody>
              <tr className="h-8">
                <td className="border border-black px-2">1. ค่าอาหารว่างและเครื่องดื่ม</td>
                <td className="border border-black px-2 text-right">{(loan.expense_snacks || 0).toLocaleString()}</td>
                <td className="border border-black px-2"></td>
              </tr>
              <tr className="h-8">
                <td className="border border-black px-2">2. ค่าอาหาร</td>
                <td className="border border-black px-2 text-right">{(loan.expense_food || 0).toLocaleString()}</td>
                <td className="border border-black px-2"></td>
              </tr>
              <tr className="h-8">
                <td className="border border-black px-2">3. ค่าเบี้ยเลี้ยง</td>
                <td className="border border-black px-2 text-right">{(loan.expense_allowance || 0).toLocaleString()}</td>
                <td className="border border-black px-2"></td>
              </tr>
              <tr className="h-8">
                <td className="border border-black px-2">4. ค่าเช่าที่พัก</td>
                <td className="border border-black px-2 text-right">{(loan.expense_accommodation || 0).toLocaleString()}</td>
                <td className="border border-black px-2"></td>
              </tr>
              <tr className="h-8">
                <td className="border border-black px-2">5. ค่าพาหนะ</td>
                <td className="border border-black px-2 text-right">{(loan.expense_transport || 0).toLocaleString()}</td>
                <td className="border border-black px-2"></td>
              </tr>
              <tr className="h-8">
                <td className="border border-black px-2">6. ค่าใช้จ่ายอื่นๆ</td>
                <td className="border border-black px-2 text-right">{(loan.expense_others || 0).toLocaleString()}</td>
                <td className="border border-black px-2"></td>
              </tr>
              <tr className="h-8 font-bold">
                <td className="border border-black px-2 text-right">รวมเงินทั้งสิ้น</td>
                <td className="border border-black px-2 text-right">{loan.amount.toLocaleString()}</td>
                <td className="border border-black px-2"></td>
              </tr>
            </tbody>
          </table>

          <p>(ตัวอักษร) <span className="border-b border-dotted border-black inline-block min-w-[300px] text-center">{bahtText(loan.amount)}</span></p>

          <div className="border border-black p-4 space-y-2">
            <p className="text-justify">
              ข้าพเจ้าสัญญาว่าจะปฏิบัติตามระเบียบของทางราชการทุกประการ และจะนำใบสำคัญคู่จ่ายที่ถูกต้องพร้อมทั้งเงินเหลือจ่าย (ถ้ามี) ส่งใช้ภายในกำหนดไว้ในระเบียบการเบิกจ่ายเงินจากคลัง คือภายใน <span className="border-b border-dotted border-black inline-block min-w-[40px] text-center">15</span> วัน นับแต่วันที่ได้รับเงินยืมนี้ ถ้าข้าพเจ้าไม่ส่งตามกำหนด ข้าพเจ้ายินยอมให้หักเงินเดือน ค่าจ้าง เบี้ยหวัด บำเหน็จ บำนาญ หรือเงินอื่นใดที่ข้าพเจ้าถึงได้รับจากทางราชการ ชดใช้จำนวนเงินที่ยืมไปจนครบถ้วนได้ทันที
            </p>
            <div className="flex justify-between mt-4">
              <p>ลงชื่อ......................................................ผู้ยืม</p>
              <p>วันที่ <span className="border-b border-dotted border-black inline-block min-w-[120px] text-center">{formatThaiDate(loan.borrow_date)}</span></p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 mt-4">
            <div className="border border-black p-4">
              <p className="font-bold">เสนอ ผู้อำนวยการ{settings.school_name}</p>
              <p className="indent-8">ได้ตรวจสอบแล้ว เห็นสมควรอนุมัติให้ยืมตามใบยืมฉบับนี้ได้ จำนวน <span className="border-b border-dotted border-black inline-block min-w-[100px] text-right">{loan.amount.toLocaleString()}</span> บาท</p>
              <p>( <span className="border-b border-dotted border-black inline-block min-w-[250px] text-center">{bahtText(loan.amount)}</span> )</p>
              <div className="flex justify-between mt-4 text-left">
                <p>ลงชื่อ......................................................เจ้าหน้าที่</p>
                <p>วันที่......................................................</p>
              </div>
            </div>

            <div className="border border-black p-4 text-center">
              <h3 className="font-bold">คำอนุมัติ</h3>
              <p>อนุมัติให้ยืมตามเงื่อนไขข้างต้น เป็นเงิน <span className="border-b border-dotted border-black inline-block min-w-[100px] text-right">{loan.amount.toLocaleString()}</span> บาท</p>
              <p>( <span className="border-b border-dotted border-black inline-block min-w-[250px] text-center">{bahtText(loan.amount)}</span> )</p>
              <div className="flex justify-between mt-4 text-left">
                <p>ลงชื่อ......................................................ผู้อนุมัติ</p>
                <p>วันที่......................................................</p>
              </div>
            </div>

            <div className="border border-black p-4 text-center">
              <h3 className="font-bold">ใบรับเงิน</h3>
              <p>ได้รับเงินยืมจำนวน <span className="border-b border-dotted border-black inline-block min-w-[100px] text-right">{loan.amount.toLocaleString()}</span> บาท ( <span className="border-b border-dotted border-black inline-block min-w-[250px] text-center">{bahtText(loan.amount)}</span> )</p>
              <p>เป็นการถูกต้องแล้ว</p>
              <div className="flex justify-between mt-4 text-left">
                <p>ลงชื่อ......................................................ผู้รับเงิน</p>
                <p>วันที่......................................................</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoanContractTemplate;
