export type LoanStatus = 'รออนุมัติ' | 'อนุมัติแล้ว' | 'ไม่อนุมัติ' | 'ค้างชำระ' | 'ล้างแล้ว' | 'เลยกำหนด';

export interface User {
  id: string;
  name: string;
  avatar: string;
  role: 'admin' | 'teacher';
}

export interface ReturnRecord {
  id: string;
  date: string;
  item: string;
  amount: number;
  balance: number;
  receipt_no: string;
}

export interface Loan {
  id: string;
  borrower_name: string;
  borrower_id: string; // This is the staff ID (e.g., T001)
  position: string; // Added position
  department: string;
  loan_type: string;
  purpose: string;
  
  // Return records
  return_records?: ReturnRecord[];
  
  // Travel/Event Dates
  event_start_date?: string; // ISO string
  event_end_date?: string; // ISO string
  
  // Expense Details
  expense_snacks?: number;
  snacks_meals?: number;
  snacks_rate?: number;
  snacks_people?: number;

  expense_food?: number;
  food_meals?: number;
  food_rate?: number;
  food_people?: number;

  expense_allowance?: number;
  allowance_days?: number;
  allowance_rate?: number;
  allowance_people?: number;

  expense_transport?: number;

  expense_accommodation?: number;
  accommodation_days?: number;
  accommodation_rate?: number;
  accommodation_rooms?: number;

  expense_others?: number;
  amount: number; // Total amount (calculated)
  
  budget_plan?: string; // For finance officer to fill
  
  borrow_date: string; // ISO string (Submission date)
  due_date?: string; // ISO string (Optional during creation, filled by admin)
  status: LoanStatus;
  cleared_date?: string; // ISO string
  fiscal_year: string; // Changed from academic_year

  // Approval Info
  approved_by?: string;
  approved_at?: string;
  reject_reason?: string;
}

export interface SystemSettings {
  id: 'main';
  school_name: string;
  admin_password_hash: string; // For deletion confirmation
  loan_types: string[];
  departments: string[];
  current_fiscal_year: string;
}

// Default values moved to settings collection in DB
export const DEFAULT_LOAN_TYPES = [
  'เงินอุดหนุน',
  'เงินกิจกรรมพัฒนาผู้เรียน',
  'เงินเรียนฟรี 15 ปี',
  'เงินรายได้สถานศึกษา',
  'เงินโครงการพิเศษ',
  'อื่นๆ'
];

export const DEFAULT_DEPARTMENTS = [
  'กลุ่มสาระวิทยาศาสตร์',
  'กลุ่มสาระคณิตศาสตร์',
  'กลุ่มสาระภาษาไทย',
  'กลุ่มสาระภาษาต่างประเทศ',
  'กลุ่มสาระสังคมศึกษา',
  'กลุ่มสาระศิลปะ',
  'กลุ่มสาระการงานอาชีพ',
  'กลุ่มสาระสุขศึกษาและพลศึกษา',
  'ฝ่ายบริหาร',
  'ฝ่ายวิชาการ',
  'ฝ่ายงบประมาณ',
  'ฝ่ายบุคคล'
];
