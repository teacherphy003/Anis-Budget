import { collection, getDocs, writeBatch, doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";
import { User, Loan, SystemSettings, DEFAULT_LOAN_TYPES, DEFAULT_DEPARTMENTS } from "./types";
import { subDays, addDays, format } from "date-fns";

export const MOCK_USERS: User[] = [
  { id: 'T001', name: 'นางสาวอานีซ๊ะ กาแม', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Anis', role: 'admin' },
  { id: 'T002', name: 'นายสมชาย ใจดี', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Somchai', role: 'teacher' },
  { id: 'T003', name: 'นางสาวสมศรี มีสุข', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Somsri', role: 'teacher' },
];

export async function seedMockData() {
  const batch = writeBatch(db);

  // Seed Settings if not exists
  const settingsSnap = await getDoc(doc(db, "settings", "main"));
  if (!settingsSnap.exists()) {
    console.log("กำลังสร้างการตั้งค่าระบบเริ่มต้น...");
    const defaultSettings: SystemSettings = {
      id: 'main',
      school_name: 'โรงเรียนตัวอย่าง',
      admin_password_hash: 'admin123', // In real app, this should be hashed
      loan_types: DEFAULT_LOAN_TYPES,
      departments: DEFAULT_DEPARTMENTS,
      current_fiscal_year: '2567'
    };
    batch.set(doc(db, "settings", "main"), defaultSettings);
  }

  // Seed Loans if empty
  const loansSnap = await getDocs(collection(db, "loans"));
  if (loansSnap.empty) {
    console.log("กำลังสร้างข้อมูลตัวอย่างระบบยืมเงิน...");
    const now = new Date();
    
    const mockLoans: Omit<Loan, 'id'>[] = [
      {
        borrower_name: 'นายสมชาย ใจดี',
        borrower_id: 'T002',
        position: 'ครู คศ.1',
        department: 'กลุ่มสาระวิทยาศาสตร์',
        loan_type: 'เงินอุดหนุน',
        amount: 5000,
        expense_food: 3000,
        expense_allowance: 2000,
        purpose: 'อบรมเชิงปฏิบัติการการใช้เครื่องมือวิทยาศาสตร์ ณ มหาวิทยาลัยนราธิวาสราชนครินทร์',
        event_start_date: format(subDays(now, 5), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
        event_end_date: format(subDays(now, 3), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
        borrow_date: format(subDays(now, 10), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
        due_date: format(addDays(now, 20), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
        status: 'ค้างชำระ',
        fiscal_year: '2567'
      },
      {
        borrower_name: 'นางสาวสมศรี มีสุข',
        borrower_id: 'T003',
        position: 'ครู คศ.2',
        department: 'กลุ่มสาระคณิตศาสตร์',
        loan_type: 'เงินกิจกรรมพัฒนาผู้เรียน',
        amount: 8750,
        expense_snacks: 1500,
        expense_food: 3000,
        expense_allowance: 1200,
        expense_transport: 2000,
        expense_accommodation: 1050,
        purpose: 'นำนักเรียนเข้าร่วมการแข่งขันคณิตศาสตร์โอลิมปิกระดับชาติ ณ จังหวัดเชียงใหม่',
        event_start_date: format(subDays(now, 15), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
        event_end_date: format(subDays(now, 12), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
        borrow_date: format(subDays(now, 25), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
        due_date: format(subDays(now, 5), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
        status: 'เลยกำหนด',
        fiscal_year: '2567'
      },
      {
        borrower_name: 'นายสมชาย ใจดี',
        borrower_id: 'T002',
        position: 'ครู คศ.1',
        department: 'กลุ่มสาระวิทยาศาสตร์',
        loan_type: 'เงินเรียนฟรี 15 ปี',
        amount: 12450.50,
        expense_food: 4000,
        expense_allowance: 2450.50,
        expense_transport: 3000,
        expense_others: 3000,
        purpose: 'จัดซื้อวัสดุอุปกรณ์การเรียนสำหรับห้องปฏิบัติการฟิสิกส์และเคมี ประจำภาคเรียนที่ 1',
        event_start_date: format(subDays(now, 65), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
        event_end_date: format(subDays(now, 65), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
        borrow_date: format(subDays(now, 70), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
        due_date: format(subDays(now, 40), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
        status: 'ล้างแล้ว',
        cleared_date: format(subDays(now, 38), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
        fiscal_year: '2567'
      },
      {
        borrower_name: 'นางสาวอานีซ๊ะ กาแม',
        borrower_id: 'T001',
        position: 'ผู้อำนวยการ',
        department: 'บริหารงานบุคคล',
        loan_type: 'เงินนอกงบประมาณ',
        amount: 25000,
        expense_food: 10000,
        expense_allowance: 5000,
        expense_transport: 5000,
        expense_accommodation: 5000,
        purpose: 'ประชุมสัมมนาผู้บริหารสถานศึกษาทั่วประเทศ ณ โรงแรมแอมบาสซาเดอร์ กรุงเทพฯ',
        event_start_date: format(addDays(now, 5), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
        event_end_date: format(addDays(now, 8), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
        borrow_date: format(now, "yyyy-MM-dd'T'HH:mm:ss'Z'"),
        due_date: format(addDays(now, 30), "yyyy-MM-dd'T'HH:mm:ss'Z'"),
        status: 'ค้างชำระ',
        fiscal_year: '2567'
      }
    ];

    mockLoans.forEach((loan, index) => {
      const loanId = `loan_${index + 1}`;
      batch.set(doc(db, "loans", loanId), loan);
    });
  }

  await batch.commit();
  console.log("สร้างข้อมูลตัวอย่างสำเร็จ!");
}
