import React, { useState, useEffect } from 'react';
import { Member, Session, Fine, FundTransaction } from './types';
import { ShieldAlert, Users, Coins, Database, FileSpreadsheet, Calendar, ShieldCheck, ToggleLeft, ToggleRight, Sparkles, HelpCircle, Flame, Sun, Moon, Settings, KeyRound, Loader2 } from 'lucide-react';
import SessionManager from './components/SessionManager';
import Leaderboard from './components/Leaderboard';
import FinesList from './components/FinesList';
import DatabasePanel from './components/DatabasePanel';
import ExcelExporter from './components/ExcelExporter';
import WeeklyStats from './components/WeeklyStats';
import TeamLogo from './components/TeamLogo';
import SystemSettings from './components/SystemSettings';
import { api, getStoredUser, AuthUser } from './lib/api';

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(getStoredUser());
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState<'SCHEDULE' | 'WEEKLY_STATS' | 'LEADERBOARD' | 'FINES' | 'DATABASE' | 'EXCEL' | 'SYSTEM_SETTINGS'>('SCHEDULE');
  const [isLoading, setIsLoading] = useState(true);

  // Sync isAdmin status based on logged-in user role
  useEffect(() => {
    setIsAdmin(user?.role === 'ADMIN' || user?.role === 'MODERATOR');
  }, [user]);

  // Theme state
  const [theme, setTheme] = useState<'LIGHT' | 'DARK_RED_BLACK'>(() => {
    return (localStorage.getItem('fc_binh_minh_theme') as 'LIGHT' | 'DARK_RED_BLACK') || 'LIGHT';
  });

  const toggleTheme = () => {
    const newTheme = theme === 'LIGHT' ? 'DARK_RED_BLACK' : 'LIGHT';
    setTheme(newTheme);
    localStorage.setItem('fc_binh_minh_theme', newTheme);
  };

  // Database States
  const [members, setMembers] = useState<Member[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [fines, setFines] = useState<Fine[]>([]);
  const [transactions, setTransactions] = useState<FundTransaction[]>([]);
  const [initialFundBalance, setInitialFundBalance] = useState(2450000);

  // Initialize and load database on mount
  useEffect(() => {
    async function loadBackendData() {
      setIsLoading(true);
      try {
        const [mList, sList, fList, tList] = await Promise.all([
          api.getMembers(),
          api.getSessions(),
          api.getFines(),
          api.getTransactions()
        ]);
        setMembers(mList);
        setSessions(sList);
        setFines(fList);
        setTransactions(tList);
      } catch (err: any) {
        console.error("Backend loading failed, displaying local feedback info", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadBackendData();
  }, []);

  // Add a new member
  const handleAddMember = async (newMemberData: Omit<Member, 'id' | 'joinedDate'>) => {
    try {
      const added = await api.createMember(newMemberData);
      setMembers(prev => [...prev, added]);
      
      // Sync sessions from server (as new members are pre-populated with PENDING)
      const updatedSessions = await api.getSessions();
      setSessions(updatedSessions);
    } catch (e: any) {
      alert(e.message || "Không thể thêm cầu thủ.");
    }
  };

  // Add multiple sessions (auto-schedule batch)
  const handleAddMultipleSessions = async (newSessions: Session[]) => {
    try {
      await api.createMultipleSessions(newSessions);
      const updated = await api.getSessions();
      setSessions(updated);
    } catch (e: any) {
      alert(e.message || "Không thể khởi tạo lịch.");
    }
  };

  // Add a new training/match session
  const handleAddSession = async (newSessionData: Omit<Session, 'id' | 'attendance'>) => {
    try {
      const added = await api.createSession(newSessionData);
      setSessions(prev => [added, ...prev]);
    } catch (e: any) {
      alert(e.message || "Không thể khởi tạo buổi tập mới.");
    }
  };

  // Update session attendance or status
  const handleUpdateSession = async (updatedSession: Session) => {
    try {
      const updated = await api.updateSession(updatedSession.id, updatedSession);
      setSessions(prev => prev.map((s) => (s.id === updated.id ? updated : s)));
    } catch (e: any) {
      alert(e.message || "Không thể cập nhật.");
    }
  };

  // Delete session
  const handleDeleteSession = async (sessionId: string) => {
    try {
      await api.deleteSession(sessionId);
      setSessions(prev => prev.filter((s) => s.id !== sessionId));
    } catch (e: any) {
      alert(e.message || "Không thể xóa lịch trình.");
    }
  };

  // Add multiple fines (e.g. from lock scan or match loss)
  const handleAddFines = async (newFines: Fine[]) => {
    try {
      const added = await api.createFines(newFines);
      setFines(prev => [...added, ...prev]);
    } catch (e: any) {
      alert(e.message || "Không thể phát phạt.");
    }
  };

  // Delete fine
  const handleDeleteFine = async (fineId: string) => {
    try {
      await api.deleteFine(fineId);
      setFines(prev => prev.filter((f) => f.id !== fineId));
    } catch (e: any) {
      alert(e.message || "Không thể xóa khoản phạt.");
    }
  };

  // Add transaction to transparent ledger
  const handleAddTransaction = async (newTxData: Omit<FundTransaction, 'id'>) => {
    try {
      const added = await api.createTransaction(newTxData);
      setTransactions(prev => [added, ...prev]);
      
      // Auto-update fine payments status in frontend too
      if (newTxData.type === 'FINE_PAYMENT') {
        const updatedFines = await api.getFines();
        setFines(updatedFines);
      }
    } catch (e: any) {
      alert(e.message || "Không thể ghi nhận giao dịch.");
    }
  };

  // Delete transaction
  const handleDeleteTransaction = async (txId: string) => {
    try {
      await api.deleteTransaction(txId);
      setTransactions(prev => prev.filter((t) => t.id !== txId));
    } catch (e: any) {
      alert(e.message || "Không thể xóa giao dịch.");
    }
  };

  // Confirm Fine Payment: move fine to PAID, and record a transparent income transaction!
  const handlePayFine = async (fineId: string) => {
    const fineToPay = fines.find((f) => f.id === fineId);
    if (!fineToPay) return;

    try {
      const newTx: Omit<FundTransaction, 'id'> = {
        type: 'FINE_PAYMENT',
        memberId: fineToPay.memberId,
        memberName: fineToPay.memberName,
        amount: fineToPay.amount,
        date: new Date().toISOString().split('T')[0],
        notes: `Đóng phạt vi phạm: ${fineToPay.notes || 'Lỗi quy định'}`,
      };
      
      await api.createTransaction(newTx);
      const [updatedFList, updatedTList] = await Promise.all([
        api.getFines(),
        api.getTransactions()
      ]);
      setFines(updatedFList);
      setTransactions(updatedTList);
      alert("Đã ghi nhận đóng phạt thành công!");
    } catch (e: any) {
      alert(e.message || "Lỗi đóng phạt.");
    }
  };

  // Handle adding manual hand-written fines
  const handleAddManualFine = async (manualFineData: Omit<Fine, 'id'>) => {
    try {
      const added = await api.createFines(manualFineData);
      setFines(prev => [...added, ...prev]);
    } catch (e: any) {
      alert(e.message || "Lỗi thêm vi phạm.");
    }
  };

  // Real-time metrics calculations
  const totalFundBalance = initialFundBalance + transactions.reduce((sum, t) => sum + t.amount, 0);

  // Unpaid fines totals
  const totalUnpaidFines = fines
    .filter((f) => f.status === 'UNPAID')
    .reduce((sum, f) => sum + f.amount, 0);

  // Paid fines totals
  const totalPaidFines = fines
    .filter((f) => f.status === 'PAID')
    .reduce((sum, f) => sum + f.amount, 0);

  // Collected July monthly funds
  const totalJulyQuỹCollected = transactions
    .filter((t) => t.type === 'FUND_MONTHLY' && t.date.startsWith('2026-07'))
    .reduce((sum, t) => sum + t.amount, 0);

  if (isLoading) {
    return (
      <div id="fc-binhminh-loader" className={`min-h-screen flex flex-col items-center justify-center gap-4 ${
        theme === 'DARK_RED_BLACK' ? 'bg-neutral-950 text-neutral-100' : 'bg-slate-50 text-slate-800'
      }`}>
        <div className="relative">
          <div className="w-16 h-16 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin"></div>
          <Flame className="w-6 h-6 text-amber-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
        </div>
        <div className="text-center">
          <p className="font-black text-sm tracking-widest uppercase">FC BÌNH MINH 2026</p>
          <p className="text-xs text-slate-400 font-medium mt-1">Đang tải đồng bộ cơ sở dữ liệu mây...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      id="fc-binhminh-app-root"
      className={`min-h-screen flex flex-col font-sans transition-colors duration-200 ${
        theme === 'DARK_RED_BLACK' ? 'bg-neutral-950 text-neutral-100' : 'bg-slate-50 text-slate-800'
      }`}
    >
      
      {/* Top Header */}
      <header
        className={`py-6 px-4 sm:px-8 shadow-md transition-all duration-300 ${
          theme === 'DARK_RED_BLACK'
            ? 'bg-gradient-to-r from-red-800 via-red-950 to-neutral-950 text-white border-b border-red-950/40'
            : 'bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-900 text-white'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-white/10 p-1.5 rounded-2xl border border-white/20 hover:scale-105 transition-transform flex-shrink-0 shadow-lg shadow-black/20">
              <TeamLogo size={64} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black tracking-tight uppercase flex items-center gap-1.5">
                  FC BÌNH MINH
                  <Flame className="w-5 h-5 text-amber-400 animate-pulse" />
                </h1>
                <span className="text-[10px] bg-amber-400 text-slate-900 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Sân cỏ Đầm Hồng
                </span>
              </div>
              <p className={`text-xs font-medium mt-1 ${theme === 'DARK_RED_BLACK' ? 'text-red-200' : 'text-blue-100'}`}>
                Cơ sở dữ liệu đám mây, bảo mật người dùng & nhắc nhở qua thư điện tử SMTP
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
            {/* User Login state display */}
            <div className="flex items-center gap-2 bg-white/10 px-3.5 py-2 rounded-2xl border border-white/15 text-white text-xs font-bold">
              <KeyRound className="w-4 h-4 text-amber-300" />
              {user ? (
                <span>
                  Đã đăng nhập: <span className="text-amber-300">{user.username}</span>
                </span>
              ) : (
                <span className="text-white/80">Chế độ xem: Khách (Guest)</span>
              )}
            </div>

            {/* Theme Switcher Button */}
            <button
              onClick={toggleTheme}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/15 active:scale-95 px-3.5 py-2 rounded-2xl border border-white/15 text-white transition-all text-xs font-bold"
              title="Chuyển đổi giao diện Sáng / Tối (Đỏ Đen)"
            >
              {theme === 'DARK_RED_BLACK' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <span>Giao diện Sáng</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-slate-200 fill-slate-200" />
                  <span>Giao diện Tối</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Real-time Dashboard Cards Panel */}
      <section
        className={`border-b shadow-sm py-5 px-4 sm:px-8 transition-colors duration-200 ${
          theme === 'DARK_RED_BLACK' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Total available fund */}
          <div
            className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
              theme === 'DARK_RED_BLACK'
                ? 'bg-gradient-to-br from-red-950/20 to-neutral-950 border-red-900/30'
                : 'bg-gradient-to-br from-blue-50/50 to-blue-50/20 border-blue-100'
            }`}
          >
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Tổng Quỹ Đội Còn Lại</span>
            <span
              className={`text-xl sm:text-2xl font-black mt-2 block ${
                theme === 'DARK_RED_BLACK' ? 'text-red-500 drop-shadow-[0_2px_10px_rgba(239,68,68,0.2)]' : 'text-blue-800'
              }`}
            >
              {totalFundBalance.toLocaleString('vi-VN')}đ
            </span>
            <span className={`text-[10px] font-medium block mt-1 ${theme === 'DARK_RED_BLACK' ? 'text-red-400/80' : 'text-blue-500'}`}>
              * Đã cộng dồn {totalPaidFines.toLocaleString('vi-VN')}đ phạt
            </span>
          </div>

          {/* Card 2: July monthly fund */}
          <div
            className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
              theme === 'DARK_RED_BLACK'
                ? 'bg-gradient-to-br from-red-950/10 to-neutral-950 border-neutral-800'
                : 'bg-gradient-to-br from-emerald-50/50 to-emerald-50/20 border-emerald-100'
            }`}
          >
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Quỹ Tháng 7 Đã Thu</span>
            <span
              className={`text-xl sm:text-2xl font-black mt-2 block ${
                theme === 'DARK_RED_BLACK' ? 'text-amber-500' : 'text-emerald-800'
              }`}
            >
              {totalJulyQuỹCollected.toLocaleString('vi-VN')}đ
            </span>
            <span className={`text-[10px] font-medium block mt-1 ${theme === 'DARK_RED_BLACK' ? 'text-neutral-500' : 'text-emerald-500'}`}>
              Hạn nộp: Trước ngày 15 hàng tháng
            </span>
          </div>

          {/* Card 3: Pending Fines */}
          <div
            className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
              theme === 'DARK_RED_BLACK'
                ? 'bg-gradient-to-br from-red-950/30 to-neutral-950 border-red-900/40'
                : 'bg-gradient-to-br from-rose-50/50 to-rose-50/20 border-rose-100'
            }`}
          >
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Phạt Chưa Thu</span>
            <span
              className={`text-xl sm:text-2xl font-black mt-2 block animate-pulse ${
                theme === 'DARK_RED_BLACK' ? 'text-red-500' : 'text-rose-800'
              }`}
            >
              {totalUnpaidFines.toLocaleString('vi-VN')}đ
            </span>
            <span className={`text-[10px] font-medium block mt-1 ${theme === 'DARK_RED_BLACK' ? 'text-rose-400/80' : 'text-rose-500'}`}>
              Cần đốc thúc nộp phạt cho Đức mẫu
            </span>
          </div>

          {/* Card 4: Total Members */}
          <div
            className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
              theme === 'DARK_RED_BLACK'
                ? 'bg-gradient-to-br from-neutral-900 to-neutral-950 border-neutral-800'
                : 'bg-gradient-to-br from-slate-50 to-slate-100 border-slate-200'
            }`}
          >
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Sĩ Số Đội Bóng</span>
            <span className={`text-xl sm:text-2xl font-black mt-2 block ${theme === 'DARK_RED_BLACK' ? 'text-neutral-200' : 'text-slate-800'}`}>
              {members.length} Cầu Thủ
            </span>
            <span className={`text-[10px] font-medium block mt-1 ${theme === 'DARK_RED_BLACK' ? 'text-neutral-500' : 'text-slate-500'}`}>
              3 Phó nhóm • 3 Thành viên đặc cách
            </span>
          </div>

        </div>
      </section>

      {/* Main Tabs Navigator */}
      <nav
        className={`sticky top-0 z-30 px-4 sm:px-8 py-3 border-b transition-colors duration-200 ${
          theme === 'DARK_RED_BLACK'
            ? 'bg-neutral-900/90 backdrop-blur-md border-neutral-800 text-neutral-200'
            : 'bg-white border-slate-200'
        }`}
      >
        <div className="max-w-7xl mx-auto flex overflow-x-auto gap-2 no-scrollbar">
          
          {/* Tab 1: Attendance Schedule */}
          <button
            onClick={() => setActiveTab('SCHEDULE')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all flex-shrink-0 ${
              activeTab === 'SCHEDULE'
                ? theme === 'DARK_RED_BLACK'
                  ? 'bg-red-600 text-white shadow-lg shadow-red-950/50'
                  : 'bg-blue-600 text-white shadow'
                : theme === 'DARK_RED_BLACK'
                ? 'text-neutral-400 hover:bg-neutral-800'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Lịch Tập & Điểm Danh
          </button>

          {/* Tab 2: Weekly Performance stats */}
          <button
            onClick={() => setActiveTab('WEEKLY_STATS')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all flex-shrink-0 ${
              activeTab === 'WEEKLY_STATS'
                ? theme === 'DARK_RED_BLACK'
                  ? 'bg-red-600 text-white shadow-lg shadow-red-950/50'
                  : 'bg-blue-600 text-white shadow'
                : theme === 'DARK_RED_BLACK'
                ? 'text-neutral-400 hover:bg-neutral-800'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Đủ 2 Trận/Tuần
          </button>

          {/* Tab 3: Leaderboard & Monthly funds */}
          <button
            onClick={() => setActiveTab('LEADERBOARD')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all flex-shrink-0 ${
              activeTab === 'LEADERBOARD'
                ? theme === 'DARK_RED_BLACK'
                  ? 'bg-red-600 text-white shadow-lg shadow-red-950/50'
                  : 'bg-blue-600 text-white shadow'
                : theme === 'DARK_RED_BLACK'
                ? 'text-neutral-400 hover:bg-neutral-800'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Coins className="w-4 h-4" />
            Nộp Quỹ & BXH Đóng Góp
          </button>

          {/* Tab 3: Fines lists */}
          <button
            onClick={() => setActiveTab('FINES')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all flex-shrink-0 relative ${
              activeTab === 'FINES'
                ? theme === 'DARK_RED_BLACK'
                  ? 'bg-red-600 text-white shadow-lg shadow-red-950/50'
                  : 'bg-blue-600 text-white shadow'
                : theme === 'DARK_RED_BLACK'
                ? 'text-neutral-400 hover:bg-neutral-800'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            Đóng Phạt & Nhắc Nhở
            {fines.filter(f => f.status === 'UNPAID').length > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full border-2 border-white shadow">
                {fines.filter(f => f.status === 'UNPAID').length}
              </span>
            )}
          </button>

          {/* Tab 4: Database history log */}
          <button
            onClick={() => setActiveTab('DATABASE')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all flex-shrink-0 ${
              activeTab === 'DATABASE'
                ? theme === 'DARK_RED_BLACK'
                  ? 'bg-red-600 text-white shadow-lg shadow-red-950/50'
                  : 'bg-blue-600 text-white shadow'
                : theme === 'DARK_RED_BLACK'
                ? 'text-neutral-400 hover:bg-neutral-800'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Database className="w-4 h-4" />
            Nhật Ký & Cơ Sở Dữ Liệu
          </button>

          {/* Tab 5: Excel Report Exporter */}
          <button
            onClick={() => setActiveTab('EXCEL')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all flex-shrink-0 ${
              activeTab === 'EXCEL'
                ? theme === 'DARK_RED_BLACK'
                  ? 'bg-red-600 text-white shadow-lg shadow-red-950/50'
                  : 'bg-blue-600 text-white shadow'
                : theme === 'DARK_RED_BLACK'
                ? 'text-neutral-400 hover:bg-neutral-800'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            Xuất Báo Cáo Excel
          </button>

          {/* Tab 6: SYSTEM SETTINGS AND NOTIFICATIONS */}
          <button
            onClick={() => setActiveTab('SYSTEM_SETTINGS')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all flex-shrink-0 ${
              activeTab === 'SYSTEM_SETTINGS'
                ? theme === 'DARK_RED_BLACK'
                  ? 'bg-red-600 text-white shadow-lg shadow-red-950/50'
                  : 'bg-blue-600 text-white shadow'
                : theme === 'DARK_RED_BLACK'
                ? 'text-neutral-400 hover:bg-neutral-800'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Settings className="w-4 h-4 text-indigo-400" />
            Hệ Thống & Thư Điện Tử
          </button>

        </div>
      </nav>

      {/* Main Container Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 animate-in fade-in slide-in-from-bottom-2 duration-200">
        
        {activeTab === 'SCHEDULE' && (
          <SessionManager
            sessions={sessions}
            members={members}
            onAddSession={handleAddSession}
            onAddMultipleSessions={handleAddMultipleSessions}
            onUpdateSession={handleUpdateSession}
            onDeleteSession={handleDeleteSession}
            onAddFines={handleAddFines}
            isAdmin={isAdmin}
            currentMemberId={user?.memberId}
            theme={theme}
          />
        )}

        {activeTab === 'WEEKLY_STATS' && (
          <WeeklyStats
            sessions={sessions}
            members={members}
            onAddFines={handleAddFines}
            isAdmin={isAdmin}
            theme={theme}
          />
        )}

        {activeTab === 'LEADERBOARD' && (
          <Leaderboard
            members={members}
            fines={fines}
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
            isAdmin={isAdmin}
            theme={theme}
          />
        )}

        {activeTab === 'FINES' && (
          <FinesList
            fines={fines}
            onPayFine={handlePayFine}
            isAdmin={isAdmin}
            theme={theme}
          />
        )}

        {activeTab === 'DATABASE' && (
          <DatabasePanel
            members={members}
            fines={fines}
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            onAddManualFine={handleAddManualFine}
            onDeleteFine={handleDeleteFine}
            onAddMember={handleAddMember}
            isAdmin={isAdmin}
            theme={theme}
          />
        )}

        {activeTab === 'EXCEL' && (
          <ExcelExporter
            members={members}
            fines={fines}
            transactions={transactions}
            theme={theme}
          />
        )}

        {activeTab === 'SYSTEM_SETTINGS' && (
          <SystemSettings
            members={members}
            theme={theme}
            currentUser={user}
            onAuthChange={setUser}
          />
        )}

      </main>

      {/* footer transparent brand */}
      <footer
        className={`py-6 text-center text-xs mt-auto transition-colors duration-200 ${
          theme === 'DARK_RED_BLACK'
            ? 'bg-neutral-900 border-t border-neutral-800 text-neutral-500'
            : 'bg-white border-t border-slate-200 text-slate-400'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>© 2026 FC Bình Minh Sân Đầm Hồng. Bản quyền thuộc về Đội bóng & Ban cán sự.</span>
          <div className="flex items-center gap-3 font-semibold">
            <span className="text-emerald-500 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              CSDL Đồng Bộ Express & Cloud SQL
            </span>
            <span>•</span>
            <span className={theme === 'DARK_RED_BLACK' ? 'text-neutral-400' : 'text-slate-500'}>
              Mã hóa nộp phạt VietQR
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
