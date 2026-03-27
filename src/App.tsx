import React, { useState, useEffect } from 'react';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  addDoc, 
  updateDoc, 
  doc,
  getDoc,
  deleteDoc,
  getDocFromServer
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { Loan, User, SystemSettings, ReturnRecord } from './types';
import { MOCK_USERS, seedMockData } from './mockData';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import BorrowForm from './components/BorrowForm';
import Records from './components/Records';
import ClearList from './components/ClearList';
import Settings from './components/Settings';
import LoginModal from './components/LoginModal';
import { AlertCircle, RefreshCw, Lock, Loader2, LogIn } from 'lucide-react';
import { differenceInDays, parseISO } from 'date-fns';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Error Boundary Component
class ErrorBoundary extends React.Component<any, any> {
  constructor(props: any) {
    super(props);
    (this as any).state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  render() {
    const { hasError, error } = (this as any).state;
    if (hasError) {
      let displayError = error;
      try {
        if (error instanceof Error && error.message.startsWith('{')) {
          displayError = JSON.parse(error.message);
        }
      } catch (e) {}

      return (
        <div className="min-h-screen bg-[#faf6ed] flex items-center justify-center p-6 text-center">
          <div className="bg-white p-10 rounded-[3rem] shadow-2xl max-w-lg border border-gray-100">
            <div className="w-20 h-20 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-8">
              <AlertCircle size={40} />
            </div>
            <h1 className="text-3xl font-black text-[#1a2744] mb-4">เกิดข้อผิดพลาดบางอย่าง</h1>
            <p className="text-gray-400 mb-8 font-medium">
              เราพบข้อผิดพลาดที่ไม่คาดคิด อาจเกิดจากปัญหาการเชื่อมต่อหรือการตั้งค่าที่ไม่ถูกต้อง
            </p>
            <pre className="bg-gray-50 p-4 rounded-2xl text-xs text-rose-600 overflow-x-auto mb-8 text-left font-mono">
              {typeof displayError === 'object' ? JSON.stringify(displayError, null, 2) : String(displayError)}
            </pre>
            <button 
              onClick={() => window.location.reload()}
              className="flex items-center justify-center gap-2 w-full bg-[#1a2744] hover:bg-[#243456] text-white py-5 rounded-3xl font-black text-xl shadow-xl shadow-[#1a2744]/20 transition-all"
            >
              <RefreshCw size={24} />
              โหลดแอปพลิเคชันใหม่
            </button>
          </div>
        </div>
      );
    }
    return (this as any).props.children;
  }
}

function App() {
  const [activeTab, setActiveTab] = useState('borrow');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USERS[1]); // Default to a teacher
  const [loans, setLoans] = useState<Loan[]>([]);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Secure Delete State
  const [showDeleteModal, setShowDeleteModal] = useState<{ id: string, type: 'loan' } | null>(null);
  const [deletePassword, setDeletePassword] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        await seedMockData();
        setIsAuthReady(true);
        // Test connection
        await getDocFromServer(doc(db, 'loans', 'test-connection')).catch((error) => {
          if (error instanceof Error && error.message.includes('the client is offline')) {
            console.error("Please check your Firebase configuration.");
          }
        });
      } catch (err) {
        console.error("Initialization error:", err);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (!isAuthReady) return;

    const q = query(collection(db, 'loans'), orderBy('borrow_date', 'desc'));
    const unsubLoans = onSnapshot(q, (snapshot) => {
      const loansData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Loan[];
      setLoans(loansData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'loans');
    });

    const unsubSettings = onSnapshot(doc(db, 'settings', 'main'), (doc) => {
      if (doc.exists()) {
        setSettings({ id: doc.id, ...doc.data() } as SystemSettings);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'settings/main');
    });

    return () => {
      unsubLoans();
      unsubSettings();
    };
  }, [isAuthReady]);

  const handleAddLoan = async (loanData: Omit<Loan, 'id'>) => {
    try {
      await addDoc(collection(db, 'loans'), loanData);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'loans');
    }
  };

  const handleAddReturnRecord = async (id: string, record: Omit<ReturnRecord, 'id'>) => {
    const loan = loans.find(l => l.id === id);
    if (!loan) return;

    const newRecord: ReturnRecord = {
      ...record,
      id: Date.now().toString()
    };

    const updatedRecords = [...(loan.return_records || []), newRecord];

    try {
      await updateDoc(doc(db, 'loans', id), {
        return_records: updatedRecords
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `loans/${id}`);
    }
  };

  const handleClearLoan = async (id: string) => {
    const loan = loans.find(l => l.id === id);
    if (!loan) return;

    if (window.confirm(`ยืนยันการล้างเงินยืมของ ${loan.borrower_name} จำนวน ฿${loan.amount.toLocaleString()}?`)) {
      try {
        await updateDoc(doc(db, 'loans', id), {
          status: 'ล้างแล้ว',
          cleared_date: new Date().toISOString()
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `loans/${id}`);
      }
    }
  };

  const handleApproveLoan = async (id: string, dueDate: string, budgetPlan: string) => {
    try {
      await updateDoc(doc(db, 'loans', id), {
        status: 'อนุมัติแล้ว',
        due_date: new Date(dueDate).toISOString(),
        budget_plan: budgetPlan,
        approved_by: currentUser.name,
        approved_at: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `loans/${id}`);
    }
  };

  const handleRejectLoan = async (id: string, reason: string) => {
    try {
      await updateDoc(doc(db, 'loans', id), {
        status: 'ไม่อนุมัติ',
        reject_reason: reason,
        approved_by: currentUser.name,
        approved_at: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `loans/${id}`);
    }
  };

  const handleUpdateSettings = async (newSettings: SystemSettings) => {
    const settingsRef = doc(db, 'settings', 'main');
    const { id, ...data } = newSettings;
    try {
      await updateDoc(settingsRef, data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'settings/main');
    }
  };

  const confirmDelete = async () => {
    if (!settings || deletePassword !== settings.admin_password_hash) {
      alert('รหัสผ่านแอดมินไม่ถูกต้อง');
      return;
    }

    if (showDeleteModal) {
      setIsDeleting(true);
      try {
        await deleteDoc(doc(db, 'loans', showDeleteModal.id));
        setShowDeleteModal(null);
        setDeletePassword('');
        alert('ลบข้อมูลสำเร็จ');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `loans/${showDeleteModal.id}`);
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const isBlocked = (borrowerId: string) => {
    return loans.some(l => 
      l.borrower_id === borrowerId && 
      l.status === 'อนุมัติแล้ว' && 
      l.due_date &&
      differenceInDays(new Date(), parseISO(l.due_date)) > 0
    );
  };

  const handleLogin = async (password: string) => {
    if (settings && password === settings.admin_password_hash) {
      setIsLoggedIn(true);
      setCurrentUser(MOCK_USERS[0]); // Set to admin
      setActiveTab('dashboard');
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(MOCK_USERS[1]); // Reset to teacher
    setActiveTab('borrow');
  };

  const isAdmin = isLoggedIn && currentUser.role === 'admin';

  if (loading || !settings) {
    return (
      <div className="min-h-screen bg-[#faf6ed] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-[#d4a039] border-t-transparent rounded-full animate-spin" />
          <p className="text-[#1a2744] font-black animate-pulse">กำลังโหลดข้อมูลระบบ...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Layout 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        isLoggedIn={isLoggedIn}
        onLogout={handleLogout}
        onOpenLogin={() => setShowLoginModal(true)}
        schoolName={settings.school_name}
      >
        {activeTab === 'dashboard' && isAdmin && <Dashboard loans={loans} />}
        {activeTab === 'borrow' && (
          <BorrowForm 
            onSubmit={handleAddLoan} 
            isBlocked={isBlocked} 
            settings={settings}
          />
        )}
        {activeTab === 'records' && isAdmin && (
          <Records 
            loans={loans} 
            isAdmin={isAdmin} 
            onDelete={(id) => setShowDeleteModal({ id, type: 'loan' })}
            onApprove={handleApproveLoan}
            onReject={handleRejectLoan}
            settings={settings}
          />
        )}
        {activeTab === 'clear' && isAdmin && <ClearList loans={loans} onClear={handleClearLoan} onAddRecord={handleAddReturnRecord} settings={settings} />}
        {activeTab === 'settings' && isAdmin && (
          <Settings 
            settings={settings} 
            onUpdate={handleUpdateSettings} 
          />
        )}
      </Layout>

      <LoginModal 
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLogin={handleLogin}
      />

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Lock className="w-8 h-8 text-rose-500" />
            </div>
            <h3 className="text-xl font-black text-center text-[#1a2744] mb-2">ยืนยันการลบข้อมูล</h3>
            <p className="text-gray-500 text-center text-sm mb-8">กรุณากรอกรหัสผ่านแอดมินเพื่อยืนยันการลบรายการนี้</p>
            
            <div className="space-y-4">
              <input 
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="รหัสผ่านแอดมิน"
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && confirmDelete()}
              />
              <div className="flex gap-3">
                <button 
                  onClick={confirmDelete}
                  disabled={isDeleting}
                  className="flex-1 bg-rose-500 text-white py-3 rounded-2xl text-sm font-black hover:bg-rose-600 transition-all flex items-center justify-center gap-2"
                >
                  {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'ยืนยันการลบ'}
                </button>
                <button 
                  onClick={() => {
                    setShowDeleteModal(null);
                    setDeletePassword('');
                  }}
                  disabled={isDeleting}
                  className="flex-1 bg-gray-100 text-gray-500 py-3 rounded-2xl text-sm font-black hover:bg-gray-200 transition-all"
                >
                  ยกเลิก
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </ErrorBoundary>
  );
}

export default App;
