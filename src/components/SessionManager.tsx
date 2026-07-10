import React, { useState, useEffect } from 'react';
import { Session, Member, AttendanceStatus, Fine } from '../types';
import { Calendar, Clock, MapPin, UserCheck, Lock, Unlock, Users, Plus, ChevronRight, Check, AlertCircle, Trash2, HelpCircle, Shuffle, Copy, RotateCcw, Sparkles } from 'lucide-react';
import { autoGenerateFinesForSession } from '../initialData';

interface SessionManagerProps {
  sessions: Session[];
  members: Member[];
  onAddSession: (session: Omit<Session, 'id' | 'attendance'>) => void;
  onAddMultipleSessions?: (sessions: Session[]) => void;
  onUpdateSession: (session: Session) => void;
  onDeleteSession: (sessionId: string) => void;
  onAddFines: (fines: Fine[]) => void;
  isAdmin: boolean;
  currentMemberId?: string;
  theme?: 'LIGHT' | 'DARK_RED_BLACK';
}

export default function SessionManager({
  sessions,
  members,
  onAddSession,
  onAddMultipleSessions,
  onUpdateSession,
  onDeleteSession,
  onAddFines,
  isAdmin,
  currentMemberId,
  theme = 'LIGHT',
}: SessionManagerProps) {
  const [selectedSessionId, setSelectedSessionId] = useState<string>(sessions[0]?.id || '');
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Form state for new session
  const [scheduleType, setScheduleType] = useState<'SINGLE' | 'BATCH'>('SINGLE');
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('2026-07-10');
  const [newTime, setNewTime] = useState('05:30');
  const [newVenue, setNewVenue] = useState('Sân bóng Đầm Hồng');

  // Batch Scheduler Form State
  const [batchWeeks, setBatchWeeks] = useState(1);
  const [batchTime, setBatchTime] = useState('05:30');
  const [batchVenue, setBatchVenue] = useState('Sân bóng Đầm Hồng');
  const [batchStartDate, setBatchStartDate] = useState('2026-07-10');

  // Match loss calculator state
  const [selectedLosingPlayers, setSelectedLosingPlayers] = useState<string[]>([]);
  const [matchResult, setMatchResult] = useState<'WIN' | 'LOSE' | 'DRAW' | null>(null);

  // Auto-fine preview state
  const [finePreview, setFinePreview] = useState<Fine[] | null>(null);

  // Team splitter states
  const [sessionSubTab, setSessionSubTab] = useState<'ATTENDANCE' | 'TEAMS'>('ATTENDANCE');
  const [pairs, setPairs] = useState<{ id: string; p1: string; p2: string }[]>([]);
  const [splitResult, setSplitResult] = useState<{ team1: Member[]; team2: Member[] } | null>(null);

  // Reset team splitting states when active session changes
  useEffect(() => {
    setSessionSubTab('ATTENDANCE');
    setPairs([]);
    setSplitResult(null);
  }, [selectedSessionId]);

  const selectedSession = sessions.find((s) => s.id === selectedSessionId);

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();

    if (scheduleType === 'SINGLE') {
      if (!newTitle || !newDate || !newTime || !newVenue) return;

      onAddSession({
        title: newTitle,
        date: newDate,
        time: newTime,
        venue: newVenue,
        isLocked: false,
      });

      setNewTitle('');
      setNewDate('2026-07-10');
      setNewTime('05:30');
      setNewVenue('Sân bóng Đầm Hồng');
      setShowAddModal(false);
      alert('Đã tạo thành công buổi tập/thi đấu đơn!');
    } else {
      if (!batchStartDate || !batchTime || !batchVenue || batchWeeks < 1) return;

      const generated: Session[] = [];
      const start = new Date(batchStartDate);

      for (let i = 0; i < batchWeeks * 7; i++) {
        const current = new Date(start);
        current.setDate(start.getDate() + i);

        const dayOfWeek = current.getDay(); // 0 is Sun, 1 is Mon, ..., 6 is Sat
        if (dayOfWeek === 0) {
          // Skip Sundays (plays "từ thứ 2 tới thứ 7 vì đá hàng ngày")
          continue;
        }

        const yyyy = current.getFullYear();
        const mm = String(current.getMonth() + 1).padStart(2, '0');
        const dd = String(current.getDate()).padStart(2, '0');
        const dateStr = `${yyyy}-${mm}-${dd}`;

        const dayNames = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
        const dayName = dayNames[dayOfWeek];

        const initialAttendance: Record<string, any> = {};
        members.forEach((m) => {
          initialAttendance[m.id] = { status: 'PENDING' };
        });

        generated.push({
          id: `s_gen_${Date.now()}_${i}`,
          date: dateStr,
          time: batchTime,
          title: `Trận đấu ${dayName} (${batchTime})`,
          venue: batchVenue,
          isLocked: false,
          attendance: initialAttendance,
        });
      }

      if (onAddMultipleSessions) {
        onAddMultipleSessions(generated);
        if (generated.length > 0) {
          setSelectedSessionId(generated[0].id);
        }
      }

      setShowAddModal(false);
      alert(`Đã tự động lập lịch ${generated.length} trận đấu hàng ngày (Thứ 2 - Thứ 7) bắt đầu từ ${batchStartDate}!`);
    }
  };

  const handleUpdateAttendance = (memberId: string, status: AttendanceStatus, additional: { checkInTime?: string; excused?: boolean } = {}) => {
    if (!selectedSession) return;

    const currentRecord = selectedSession.attendance[memberId] || { status: 'PENDING' };
    const updatedAttendance = {
      ...selectedSession.attendance,
      [memberId]: {
        ...currentRecord,
        status,
        checkInTime: additional.checkInTime !== undefined ? additional.checkInTime : currentRecord.checkInTime,
        excused: additional.excused !== undefined ? additional.excused : currentRecord.excused,
        lastUpdated: new Date().toISOString(),
      },
    };

    onUpdateSession({
      ...selectedSession,
      attendance: updatedAttendance,
    });
  };

  // Lock and trigger auto-fines!
  const handleLockSession = () => {
    if (!selectedSession) return;

    if (selectedSession.isLocked) {
      // Unlock
      const confirmUnlock = window.confirm('Bạn có chắc muốn mở khóa điểm danh cho trận đấu này? Các khoản phạt đã tính trước đó vẫn sẽ được lưu trữ trong lịch sử phạt.');
      if (confirmUnlock) {
        onUpdateSession({
          ...selectedSession,
          isLocked: false,
        });
      }
    } else {
      // Calculate fines before locking
      const autoFines = autoGenerateFinesForSession(selectedSession, members);
      
      if (autoFines.length > 0) {
        setFinePreview(autoFines);
      } else {
        // Just lock if no fines
        onUpdateSession({
          ...selectedSession,
          isLocked: true,
        });
        alert('Đã khóa điểm danh thành công! Không phát hiện vi phạm nội quy nào.');
      }
    }
  };

  const handleConfirmFines = () => {
    if (!selectedSession || !finePreview) return;

    onAddFines(finePreview);
    onUpdateSession({
      ...selectedSession,
      isLocked: true,
    });

    setFinePreview(null);
    alert(`Đã khóa điểm danh và tự động phát sinh ${finePreview.length} khoản phạt vi phạm nội quy!`);
  };

  // Record match loss fines
  const handleCalculateMatchLoss = () => {
    if (!selectedSession || !matchResult) return;

    if (matchResult === 'LOSE' && selectedLosingPlayers.length === 0) {
      alert('Vui lòng chọn các thành viên trong đội thua để tính phạt!');
      return;
    }

    let calculatedFines: Fine[] = [];
    const playerLossCount = selectedLosingPlayers.length;

    if (matchResult === 'LOSE') {
      // Rule: 3-5 players: 50k flat divided. 6+ players: 10k/person
      const isSmallGroup = playerLossCount >= 3 && playerLossCount <= 5;
      const amountPerPlayer = isSmallGroup ? Math.round(50000 / playerLossCount) : 10000;

      calculatedFines = selectedLosingPlayers.map((memberId) => {
        const player = members.find((m) => m.id === memberId);
        return {
          id: `f_loss_${selectedSession.id}_${memberId}`,
          memberId,
          memberName: player?.name || 'Thành viên',
          sessionId: selectedSession.id,
          sessionTitle: selectedSession.title,
          type: 'MATCH_LOSS',
          amount: amountPerPlayer,
          date: selectedSession.date,
          status: 'UNPAID',
          notes: `Tự động: Phạt thua trận ${selectedSession.title} (Đội có ${playerLossCount} người, phạt ${amountPerPlayer.toLocaleString('vi-VN')}đ/người)`
        };
      });
    }

    onUpdateSession({
      ...selectedSession,
      matchResult,
      losingTeamPlayers: selectedLosingPlayers,
    });

    if (calculatedFines.length > 0) {
      onAddFines(calculatedFines);
      alert(`Đã ghi nhận kết quả và phát sinh phạt thua trận cho ${playerLossCount} cầu thủ!`);
    } else {
      alert('Đã cập nhật kết quả trận đấu!');
    }

    // Reset
    setSelectedLosingPlayers([]);
    setMatchResult(null);
  };

  const attendanceCount = selectedSession
    ? Object.values(selectedSession.attendance).filter((a) => a.status === 'YES' || a.status === 'LATE').length
    : 0;

  const getVietnameseDayOfWeek = (dateStr: string): string => {
    const d = new Date(dateStr);
    const day = d.getDay();
    if (day === 0) return 'Chủ Nhật';
    return `Thứ ${day + 1}`;
  };

  return (
    <div id="session-manager-wrapper" className="grid grid-cols-1 xl:grid-cols-4 gap-6">
      
      {/* Session List Sidebar */}
      <div
        className={`xl:col-span-1 rounded-2xl shadow-sm border p-4 transition-colors duration-200 ${
          theme === 'DARK_RED_BLACK' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-slate-100'
        }`}
      >
        <div className="flex justify-between items-center mb-4 px-2">
          <h3
            className={`font-bold text-sm tracking-tight flex items-center gap-1.5 ${
              theme === 'DARK_RED_BLACK' ? 'text-neutral-200' : 'text-slate-800'
            }`}
          >
            <Calendar className={`w-4 h-4 ${theme === 'DARK_RED_BLACK' ? 'text-red-500' : 'text-blue-500'}`} />
            Lịch Trình Tập Luyện
          </h3>
          {isAdmin && (
            <button
              onClick={() => {
                setScheduleType('SINGLE');
                setShowAddModal(true);
              }}
              className={`p-1.5 rounded-lg transition-colors ${
                theme === 'DARK_RED_BLACK' ? 'bg-red-950/40 text-red-400 hover:bg-red-900/40' : 'bg-blue-50 hover:bg-blue-100 text-blue-600'
              }`}
              title="Lập lịch tập/thi đấu mới"
            >
              <Plus className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* List of Sessions */}
        <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
          {sessions.map((session) => {
            const isSelected = session.id === selectedSessionId;
            const isCompleted = new Date(session.date) < new Date();
            const dayOfWeek = getVietnameseDayOfWeek(session.date);
            return (
              <button
                key={session.id}
                onClick={() => {
                  setSelectedSessionId(session.id);
                  setFinePreview(null);
                  setSelectedLosingPlayers([]);
                  setMatchResult(null);
                }}
                className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between group ${
                  isSelected
                    ? theme === 'DARK_RED_BLACK'
                      ? 'border-red-500 bg-red-950/20 ring-2 ring-red-950/30'
                      : 'border-blue-500 bg-blue-50/20 ring-2 ring-blue-50'
                    : theme === 'DARK_RED_BLACK'
                    ? 'border-neutral-800/60 bg-neutral-900/30 hover:bg-neutral-800/40'
                    : 'border-slate-100 bg-slate-50/20 hover:bg-slate-50/50'
                }`}
              >
                <div className="min-w-0 flex-1 pr-2">
                  <div
                    className={`font-bold text-xs truncate transition-colors ${
                      isSelected
                        ? theme === 'DARK_RED_BLACK'
                          ? 'text-red-400'
                          : 'text-blue-600'
                        : theme === 'DARK_RED_BLACK'
                        ? 'text-neutral-300 group-hover:text-red-400'
                        : 'text-slate-800 group-hover:text-blue-600'
                    }`}
                  >
                    {session.title}
                  </div>
                  <div
                    className={`flex items-center gap-2 mt-1 text-[10px] font-medium ${
                      theme === 'DARK_RED_BLACK' ? 'text-neutral-500' : 'text-slate-400'
                    }`}
                  >
                    <span className="flex items-center gap-0.5">
                      <Clock className="w-3 h-3" />
                      {session.time} • {dayOfWeek} ({session.date})
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {session.isLocked ? (
                    <span
                      className={`p-1 rounded-md ${
                        theme === 'DARK_RED_BLACK' ? 'bg-neutral-800 text-neutral-500' : 'bg-slate-100 text-slate-500'
                      }`}
                      title="Đã khóa điểm danh"
                    >
                      <Lock className="w-3 h-3" />
                    </span>
                  ) : (
                    <span
                      className={`p-1 rounded-md ${
                        theme === 'DARK_RED_BLACK' ? 'bg-red-950/30 text-red-400' : 'bg-emerald-50 text-emerald-600'
                      }`}
                      title="Đang mở điểm danh"
                    >
                      <Unlock className="w-3 h-3" />
                    </span>
                  )}
                  <ChevronRight className={`w-4 h-4 ${theme === 'DARK_RED_BLACK' ? 'text-neutral-700' : 'text-slate-300'}`} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Panel */}
      <div
        className={`xl:col-span-3 rounded-2xl shadow-sm border p-6 flex flex-col justify-between transition-colors duration-200 ${
          theme === 'DARK_RED_BLACK' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-slate-100'
        }`}
      >
        {selectedSession ? (
          <div>
            {/* Session Info Header */}
            <div className="border-b border-slate-100 pb-5 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold text-slate-800">{selectedSession.title}</h2>
                  {selectedSession.isLocked ? (
                    <span className="bg-slate-100 text-slate-500 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 border border-slate-200">
                      <Lock className="w-3 h-3" />
                      ĐÃ KHÓA ĐIỂM DANH
                    </span>
                  ) : (
                    <span className="bg-emerald-50 text-emerald-600 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 border border-emerald-200">
                      <Unlock className="w-3 h-3" />
                      ĐANG MỞ ĐIỂM DANH (Hạn: 22:00 hôm trước)
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-500 font-medium">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    {selectedSession.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4 text-slate-400" />
                    {selectedSession.time}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    {selectedSession.venue}
                  </span>
                  <span className="flex items-center gap-1 bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-bold">
                    <Users className="w-3.5 h-3.5" />
                    Đã chọn tham gia: {attendanceCount} người
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              {isAdmin && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleLockSession}
                    className={`font-semibold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-sm transition-all ${
                      selectedSession.isLocked
                        ? 'bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    {selectedSession.isLocked ? (
                      <>
                        <Unlock className="w-4 h-4" />
                        Mở khóa điểm danh
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        Khóa điểm danh & Phát phạt
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => {
                      if (window.confirm('Bạn có chắc muốn xóa vĩnh viễn buổi tập này khỏi cơ sở dữ liệu?')) {
                        onDeleteSession(selectedSession.id);
                        if (sessions.length > 1) {
                          setSelectedSessionId(sessions[0].id);
                        }
                      }
                    }}
                    className="p-2 border border-rose-100 hover:bg-rose-50 text-rose-600 rounded-xl transition-colors"
                    title="Xóa buổi này"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Attendance Lock Notification */}
            {!selectedSession.isLocked && (
              <div className="mb-4 bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-xl text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-amber-600" />
                <div>
                  <span className="font-bold">Quy định điểm danh:</span> Hạn điểm danh cuối cùng là đúng <span className="font-bold">22h00 đêm hôm trước</span>. Quá 22h00, mọi thay đổi lựa chọn (từ Đi sang Vắng) sẽ bị <span className="font-bold">phạt tự động 20.000đ</span> (ngoại trừ lý do ốm đau hoặc việc gia đình đột xuất). Không điểm danh phạt 20.000đ.
                </div>
              </div>
            )}

            {/* Tab Selection */}
            <div className="flex border-b border-slate-100 mb-6 gap-4">
              <button
                onClick={() => setSessionSubTab('ATTENDANCE')}
                className={`pb-3 px-1 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
                  sessionSubTab === 'ATTENDANCE'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                <Users className="w-4 h-4" />
                1. Điểm Danh & Phạt Trận
              </button>
              <button
                onClick={() => setSessionSubTab('TEAMS')}
                className={`pb-3 px-1 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 ${
                  sessionSubTab === 'TEAMS'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                <Shuffle className="w-4 h-4" />
                2. Chia Đội Ngẫu Nhiên & Chia Cặp
                <span className="bg-blue-50 text-blue-600 text-[9px] px-2 py-0.5 rounded-full font-bold">
                  Áo Xanh / Đỏ
                </span>
              </button>
            </div>

            {sessionSubTab === 'ATTENDANCE' ? (
              <>
                {/* Attendance Roster Grid */}
                <div className="mt-4">
                  <h3 className="font-bold text-slate-800 text-sm mb-3">Danh sách điểm danh thành viên ({members.length} người)</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-1">
                    {members.map((member) => {
                      const record = selectedSession.attendance[member.id] || { status: 'PENDING' };
                      
                      return (
                        <div
                          key={member.id}
                          className="p-3 border border-slate-100 hover:border-slate-200 bg-slate-50/20 rounded-xl flex items-center justify-between gap-3 transition-colors text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-slate-800 flex items-center gap-1.5">
                              {member.name}
                              {member.isSpecial && (
                                <span className="text-[9px] bg-indigo-50 text-indigo-600 font-bold px-1 py-0.2 rounded border border-indigo-200/50">
                                  Đặc cách
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 font-medium">
                              {member.role} {record.checkInTime ? `• Ra sân lúc: ${record.checkInTime}` : ''}
                            </div>
                          </div>

                          {/* Interactive Buttons for Attendance */}
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            {(selectedSession.isLocked || (!isAdmin && currentMemberId !== member.id)) ? (
                              <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                                record.status === 'YES' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                                record.status === 'LATE' ? 'bg-orange-50 text-orange-600 border border-orange-100' :
                                record.status === 'ABSENT_UNEXCUSED' ? 'bg-rose-50 text-rose-600 border border-rose-100' :
                                record.status === 'NO' ? 'bg-slate-100 text-slate-500' :
                                'bg-amber-50 text-amber-600 border border-amber-100'
                              }`}>
                                {record.status === 'YES' ? 'Tham gia' :
                                 record.status === 'LATE' ? 'Ra muộn' :
                                 record.status === 'ABSENT_UNEXCUSED' ? 'Đăng ký ko đá' :
                                 record.status === 'NO' ? 'Vắng' : 'Chưa điểm danh'}
                              </span>
                            ) : (
                              <div className="flex items-center gap-1 bg-white border border-slate-200/80 rounded-lg p-0.5">
                                {/* Option YES */}
                                <button
                                  onClick={() => handleUpdateAttendance(member.id, 'YES')}
                                  className={`px-2 py-1 rounded-md font-semibold text-[10px] transition-colors ${
                                    record.status === 'YES'
                                      ? 'bg-emerald-600 text-white'
                                      : 'text-slate-500 hover:bg-slate-50'
                                  }`}
                                >
                                  Đá
                                </button>

                                {/* Option NO */}
                                <button
                                  onClick={() => {
                                    const exc = window.confirm(`Có lý do ốm đau / việc gia đình đột xuất cho ${member.name} (Không phạt 20k)?`);
                                    handleUpdateAttendance(member.id, 'NO', { excused: exc });
                                  }}
                                  className={`px-2 py-1 rounded-md font-semibold text-[10px] transition-colors ${
                                    record.status === 'NO'
                                      ? record.excused ? 'bg-indigo-600 text-white' : 'bg-slate-500 text-white'
                                      : 'text-slate-500 hover:bg-slate-50'
                                  }`}
                                >
                                  Vắng{record.status === 'NO' && record.excused ? ' (Lý do)' : ''}
                                </button>

                                {/* Option LATE */}
                                <button
                                  onClick={() => {
                                    const checkTime = window.prompt("Nhập giờ ra sân (Ví dụ: 05:45):", record.checkInTime || "05:45");
                                    if (checkTime !== null) {
                                      handleUpdateAttendance(member.id, 'LATE', { checkInTime: checkTime });
                                    }
                                  }}
                                  className={`px-2 py-1 rounded-md font-semibold text-[10px] transition-colors ${
                                    record.status === 'LATE'
                                      ? 'bg-orange-600 text-white'
                                      : 'text-slate-500 hover:bg-slate-50'
                                  }`}
                                >
                                  Muộn
                                </button>

                                {/* Option ABSENT_UNEXCUSED */}
                                <button
                                  onClick={() => handleUpdateAttendance(member.id, 'ABSENT_UNEXCUSED')}
                                  className={`px-2 py-1 rounded-md font-semibold text-[10px] transition-colors ${
                                    record.status === 'ABSENT_UNEXCUSED'
                                      ? 'bg-rose-600 text-white'
                                      : 'text-slate-500 hover:bg-slate-50'
                                  }`}
                                  title="Chọn đi đá nhưng thực tế không ra sân"
                                >
                                  Ko ra
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Match Loss calculator Section */}
                {selectedSession.isLocked && (
                  <div className="mt-8 border-t border-slate-100 pt-6">
                    <h3 className="font-bold text-slate-850 text-sm mb-2 flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-indigo-500" />
                      Báo Cáo Thua Trận & Phạt Đội Thua
                    </h3>
                    <p className="text-xs text-slate-400 mb-4">
                      * Mỗi trận đấu, đội thua đóng 50k vào quỹ đội (khi mỗi đội đá 3,4,5 người), nếu mỗi đội đá 6,7 người trở lên thì tính 10k 1 người / đội thua.
                    </p>

                    {selectedSession.matchResult ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs">
                        <span className="font-bold text-slate-700 block mb-2">Kết quả đã ghi nhận:</span>
                        <div className="space-y-1">
                          <div>Kết quả: <span className={`font-bold ${selectedSession.matchResult === 'WIN' ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {selectedSession.matchResult === 'WIN' ? 'THẮNG' : selectedSession.matchResult === 'LOSE' ? 'THUA' : 'HÒA'}
                          </span></div>
                          {selectedSession.matchResult === 'LOSE' && (
                            <div>Cầu thủ chịu phạt thua trận ({selectedSession.losingTeamPlayers?.length || 0} người): <span className="font-semibold text-slate-800">
                              {selectedSession.losingTeamPlayers?.map(id => members.find(m => m.id === id)?.name).join(', ') || 'N/A'}
                            </span></div>
                          )}
                        </div>
                      </div>
                    ) : isAdmin ? (
                      <div className="bg-slate-50/50 rounded-xl border border-slate-150 p-4 text-xs space-y-4">
                        <div className="flex items-center gap-4">
                          <span className="font-semibold text-slate-700">Trận đấu này kết quả thế nào?</span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setMatchResult('WIN')}
                              className={`px-3 py-1.5 rounded-lg border font-bold ${matchResult === 'WIN' ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-200 text-slate-600 bg-white hover:bg-slate-50'}`}
                            >
                              THẮNG TRẬN
                            </button>
                            <button
                              onClick={() => setMatchResult('LOSE')}
                              className={`px-3 py-1.5 rounded-lg border font-bold ${matchResult === 'LOSE' ? 'bg-rose-600 border-rose-600 text-white' : 'border-slate-200 text-slate-600 bg-white hover:bg-slate-50'}`}
                            >
                              THUA TRẬN
                            </button>
                            <button
                              onClick={() => setMatchResult('DRAW')}
                              className={`px-3 py-1.5 rounded-lg border font-bold ${matchResult === 'DRAW' ? 'bg-slate-600 border-slate-600 text-white' : 'border-slate-200 text-slate-600 bg-white hover:bg-slate-50'}`}
                            >
                              HÒA TRẬN
                            </button>
                          </div>
                        </div>

                        {/* If LOSE, select squad */}
                        {matchResult === 'LOSE' && (
                          <div className="space-y-3 pt-3 border-t border-slate-200/60 animate-in fade-in duration-150">
                            <span className="font-semibold text-slate-700 block">Chọn những cầu thủ đá đội thua trận này (để tính phạt):</span>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[150px] overflow-y-auto pr-1">
                              {members.map((member) => {
                                const isSelected = selectedLosingPlayers.includes(member.id);
                                return (
                                  <button
                                    key={member.id}
                                    onClick={() => {
                                      if (isSelected) {
                                        setSelectedLosingPlayers(selectedLosingPlayers.filter(id => id !== member.id));
                                      } else {
                                        setSelectedLosingPlayers([...selectedLosingPlayers, member.id]);
                                      }
                                    }}
                                    className={`p-2 rounded-lg border text-left flex items-center justify-between ${
                                      isSelected
                                        ? 'bg-rose-50 border-rose-300 text-rose-800 font-bold'
                                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}
                                  >
                                    <span className="truncate">{member.name}</span>
                                    {isSelected && <Check className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />}
                                  </button>
                                );
                              })}
                            </div>

                            <div className="bg-rose-50 text-rose-800 p-2.5 rounded-lg border border-rose-100 flex items-center gap-1.5 text-[11px]">
                              <HelpCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                              <div>
                                {selectedLosingPlayers.length >= 3 && selectedLosingPlayers.length <= 5 ? (
                                  <span>Đội thua có <span className="font-extrabold">{selectedLosingPlayers.length} người</span>. Mức phạt: <span className="font-extrabold">50.000đ chia đều</span> = <span className="font-extrabold">{Math.round(50000 / selectedLosingPlayers.length).toLocaleString('vi-VN')}đ/người</span>.</span>
                                ) : selectedLosingPlayers.length >= 6 ? (
                                  <span>Đội thua có <span className="font-extrabold">{selectedLosingPlayers.length} người</span>. Mức phạt: <span className="font-extrabold">10.000đ/người</span>.</span>
                                ) : (
                                  <span>Vui lòng chọn tối thiểu 3 cầu thủ của đội thua để xem công thức phạt tương ứng.</span>
                                )}
                              </div>
                            </div>

                            <div className="flex justify-end pt-2">
                              <button
                                onClick={handleCalculateMatchLoss}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl flex items-center gap-1 shadow-sm transition-colors"
                              >
                                Xác Nhận Lưu Kết Quả & Phạt
                              </button>
                            </div>
                          </div>
                        )}

                        {matchResult && matchResult !== 'LOSE' && (
                          <div className="flex justify-end pt-2">
                            <button
                              onClick={handleCalculateMatchLoss}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl flex items-center gap-1 shadow-sm transition-colors"
                            >
                              Xác Nhận Lưu Kết Quả ({matchResult === 'WIN' ? 'Thắng' : 'Hòa'})
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-slate-400 text-xs italic">
                        Chưa có kết quả trận đấu được ghi nhận. Quản trị viên mới có thể báo cáo kết quả thi đấu.
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              /* --- Team Splitter Feature --- */
              <div className="space-y-6 animate-in fade-in duration-200 text-xs">
                {(() => {
                  const attending = members.filter((m) => {
                    const rec = selectedSession.attendance[m.id];
                    return rec && (rec.status === 'YES' || rec.status === 'LATE');
                  });

                  if (attending.length === 0) {
                    return (
                      <div className="text-center py-12 bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                        <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                        <span className="font-bold text-slate-700 block">Chưa có ai điểm danh tham gia!</span>
                        <p className="text-[11px] text-slate-400 mt-1 max-w-sm mx-auto">
                          Vui lòng quay lại tab "Điểm Danh & Phạt Trận" để chọn trạng thái "Đá" hoặc "Muộn" cho các thành viên ra sân hôm nay trước khi chia đội.
                        </p>
                        <button
                          onClick={() => setSessionSubTab('ATTENDANCE')}
                          className="mt-4 px-4 py-2 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700"
                        >
                          Đến Tab Điểm Danh
                        </button>
                      </div>
                    );
                  }

                  // Find assigned players
                  const assignedIds = new Set<string>();
                  pairs.forEach((p) => {
                    if (p.p1) assignedIds.add(p.p1);
                    if (p.p2) assignedIds.add(p.p2);
                  });
                  const unpaired = attending.filter((p) => !assignedIds.has(p.id));

                  // Dropdown filtering helper
                  const getAvailablePlayers = (currentSelectedId: string) => {
                    return attending.filter((p) => !assignedIds.has(p.id) || p.id === currentSelectedId);
                  };

                  const handleAutoPair = () => {
                    const newPairs: { id: string; p1: string; p2: string }[] = [];
                    // Simple top-down sequence pairing
                    for (let i = 0; i < attending.length - 1; i += 2) {
                      newPairs.push({
                        id: `pair_${Date.now()}_${i}`,
                        p1: attending[i].id,
                        p2: attending[i+1].id,
                      });
                    }
                    setPairs(newPairs);
                    setSplitResult(null);
                  };

                  const handleAddPair = () => {
                    setPairs([...pairs, { id: `pair_${Date.now()}_manual`, p1: '', p2: '' }]);
                  };

                  const handleRemovePair = (id: string) => {
                    setPairs(pairs.filter((p) => p.id !== id));
                    setSplitResult(null);
                  };

                  const handleUpdatePairValue = (pairId: string, field: 'p1' | 'p2', value: string) => {
                    setPairs(
                      pairs.map((p) => (p.id === pairId ? { ...p, [field]: value } : p))
                    );
                    setSplitResult(null);
                  };

                  const handleSplitTeams = () => {
                    const team1: Member[] = [];
                    const team2: Member[] = [];
                    const activeAssignedIds = new Set<string>();

                    // 1. Process defined pairs
                    pairs.forEach((p) => {
                      const m1 = members.find((mem) => mem.id === p.p1);
                      const m2 = members.find((mem) => mem.id === p.p2);
                      
                      if (m1 && m2) {
                        activeAssignedIds.add(m1.id);
                        activeAssignedIds.add(m2.id);
                        if (Math.random() < 0.5) {
                          team1.push(m1);
                          team2.push(m2);
                        } else {
                          team1.push(m2);
                          team2.push(m1);
                        }
                      } else if (m1) {
                        activeAssignedIds.add(m1.id);
                        if (Math.random() < 0.5) team1.push(m1); else team2.push(m1);
                      } else if (m2) {
                        activeAssignedIds.add(m2.id);
                        if (Math.random() < 0.5) team1.push(m2); else team2.push(m2);
                      }
                    });

                    // 2. Distribute leftover unpaired attending players
                    const leftovers = attending.filter((p) => !activeAssignedIds.has(p.id));
                    // Shuffle leftovers to keep it random
                    const shuffledLeftovers = [...leftovers].sort(() => Math.random() - 0.5);

                    shuffledLeftovers.forEach((p) => {
                      if (team1.length <= team2.length) {
                        team1.push(p);
                      } else {
                        team2.push(p);
                      }
                    });

                    setSplitResult({ team1, team2 });
                  };

                  const handleCopyClipboard = () => {
                    if (!splitResult) return;
                    const text = `⚽ DANH SÁCH CHIA ĐỘI FC BÌNH MINH ⚽
📅 Trận đấu: ${selectedSession.title} (${selectedSession.date})
🏟️ Sân bóng: ${selectedSession.venue}
👥 Số lượng: ${attending.length} cầu thủ tham gia

🔵 ĐỘI 1 - ÁO XANH (🔵):
${splitResult.team1.map((p, i) => `${i + 1}. ${p.name} (${p.role === 'Thành viên' ? 'TV' : p.role})`).join('\n')}

🔴 ĐỘI 2 - ÁO ĐỎ (🔴):
${splitResult.team2.map((p, i) => `${i + 1}. ${p.name} (${p.role === 'Thành viên' ? 'TV' : p.role})`).join('\n')}

Chúc anh em hai đội thi đấu cống hiến, tràn đầy năng lượng hừng hực và rực rỡ! 💪🔥⚽`;

                    navigator.clipboard.writeText(text);
                    alert('Đã sao chép danh sách chia đội! Hãy dán (Paste) vào nhóm Zalo/Zalo-SMS của đội bóng.');
                  };

                  return (
                    <div className="space-y-6">
                      <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4">
                        <span className="font-bold text-slate-700 block mb-1">Cơ chế chia cặp cân bằng sức mạnh:</span>
                        <p className="text-slate-500 text-[11px] leading-relaxed">
                          Nhập các cặp đối kháng có trình độ tương đương (ví dụ: <span className="font-bold text-slate-700">Đức Mẩu</span> đối đầu với <span className="font-bold text-slate-700">Đức Pet</span>). Khi bấm "CHIA ĐỘI", hệ thống sẽ tự động bốc thăm chia ngẫu nhiên 1 người sang <span className="font-bold text-blue-600">Đội Áo Xanh</span> và người kia sang <span className="font-bold text-rose-600">Đội Áo Đỏ</span>. Đảm bảo lực lượng 2 bên đồng đều nhất có thể!
                        </p>
                      </div>

                      {/* Header with quick stats */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <div>
                          <span className="font-bold text-slate-800 text-sm">Cài đặt các Cặp Đấu đối kháng ({pairs.length} cặp)</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Hôm nay có {attending.length} cầu thủ điểm danh thi đấu.</span>
                        </div>

                        <div className="flex items-center gap-2 self-start sm:self-auto">
                          <button
                            type="button"
                            onClick={handleAutoPair}
                            className="px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold rounded-xl flex items-center gap-1 transition-all"
                            title="Xếp cặp nhanh từ trên xuống dưới danh sách"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            Xếp Cặp Tự Động
                          </button>
                          <button
                            type="button"
                            onClick={handleAddPair}
                            className="px-3 py-1.5 border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold rounded-xl flex items-center gap-1 transition-all"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Thêm Cặp Thủ Công
                          </button>
                          {pairs.length > 0 && (
                            <button
                              type="button"
                              onClick={() => { setPairs([]); setSplitResult(null); }}
                              className="px-2.5 py-1.5 text-slate-400 hover:text-slate-600 font-semibold"
                            >
                              Xóa Hết
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Pairs listing */}
                      {pairs.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[220px] overflow-y-auto pr-1">
                          {pairs.map((pair, index) => {
                            const avail1 = getAvailablePlayers(pair.p1);
                            const avail2 = getAvailablePlayers(pair.p2);

                            return (
                              <div
                                key={pair.id}
                                className="p-3 bg-slate-50/50 border border-slate-150 rounded-xl flex items-center justify-between gap-2"
                              >
                                <span className="font-bold text-slate-400 text-[11px] flex-shrink-0 w-12">
                                  Cặp {index + 1}:
                                </span>

                                <div className="flex-1 grid grid-cols-2 gap-2">
                                  {/* Select 1 */}
                                  <select
                                    value={pair.p1}
                                    onChange={(e) => handleUpdatePairValue(pair.id, 'p1', e.target.value)}
                                    className="border border-slate-200 rounded-lg p-1.5 bg-white text-xs text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
                                  >
                                    <option value="">-- Chọn Cầu Thủ A --</option>
                                    {avail1.map((p) => (
                                      <option key={p.id} value={p.id}>
                                        {p.name} ({p.role.slice(0, 5)})
                                      </option>
                                    ))}
                                  </select>

                                  {/* Select 2 */}
                                  <select
                                    value={pair.p2}
                                    onChange={(e) => handleUpdatePairValue(pair.id, 'p2', e.target.value)}
                                    className="border border-slate-200 rounded-lg p-1.5 bg-white text-xs text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
                                  >
                                    <option value="">-- Chọn Cầu Thủ B --</option>
                                    {avail2.map((p) => (
                                      <option key={p.id} value={p.id}>
                                        {p.name} ({p.role.slice(0, 5)})
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleRemovePair(pair.id)}
                                  className="text-slate-300 hover:text-rose-600 p-1 transition-colors"
                                  title="Xóa cặp này"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl text-slate-400 italic">
                          Chưa lập cặp đấu đối kháng. Bạn có thể bấm "Xếp Cặp Tự Động" hoặc bấm "CHIA ĐỘI" để chia ngẫu nhiên toàn bộ thành viên.
                        </div>
                      )}

                      {/* Unpaired list */}
                      {unpaired.length > 0 && (
                        <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4">
                          <span className="font-bold text-slate-700 block mb-2">Thành viên lẻ / chưa ghép cặp ({unpaired.length}):</span>
                          <div className="flex flex-wrap gap-1.5 max-h-[100px] overflow-y-auto">
                            {unpaired.map((p) => (
                              <span
                                key={p.id}
                                className="bg-white border border-slate-200 text-slate-600 px-2 py-1 rounded-lg font-semibold text-[10px]"
                              >
                                {p.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Split Actions */}
                      <div className="flex justify-center pt-2">
                        <button
                          type="button"
                          onClick={handleSplitTeams}
                          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-xs tracking-wider rounded-xl shadow-md hover:shadow-lg flex items-center gap-2 transition-all"
                        >
                          <Shuffle className="w-4 h-4 animate-spin-slow" />
                          CHIA ĐỘI NGAY (XANH VS ĐỎ)
                        </button>
                      </div>

                      {/* Result visualization */}
                      {splitResult && (
                        <div className="border-t border-slate-100 pt-6 space-y-4 animate-in fade-in duration-300">
                          <div className="flex items-center justify-between">
                            <h4 className="font-black text-slate-800 text-sm flex items-center gap-1">
                              ⚽ KẾT QUẢ PHÂN ĐỘI FC BÌNH MINH
                            </h4>

                            <button
                              type="button"
                              onClick={handleCopyClipboard}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-1 shadow-sm transition-all text-xs"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              Sao chép đội hình (Zalo)
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Team 1: Blue Shirt */}
                            <div className="bg-blue-50/30 border border-blue-100 rounded-2xl p-5">
                              <div className="flex items-center justify-between border-b border-blue-100 pb-3 mb-3">
                                <span className="font-black text-blue-800 text-sm flex items-center gap-1.5">
                                  <span className="w-3.5 h-3.5 rounded-full bg-blue-600"></span>
                                  ĐỘI 1 — ÁO XANH ({splitResult.team1.length} người)
                                </span>
                                <span className="text-[10px] text-blue-500 font-bold uppercase tracking-wider">
                                  Auto Áo Xanh
                                </span>
                              </div>
                              <ul className="space-y-2">
                                {splitResult.team1.map((p, idx) => (
                                  <li
                                    key={p.id}
                                    className="bg-white/80 border border-blue-50 rounded-xl p-2.5 flex items-center justify-between"
                                  >
                                    <span className="font-bold text-slate-800">
                                      {idx + 1}. {p.name}
                                    </span>
                                    <span className="text-[10px] text-blue-500 font-semibold bg-blue-50/50 px-2 py-0.5 rounded-md">
                                      {p.role}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Team 2: Red Shirt */}
                            <div className="bg-rose-50/30 border border-rose-100 rounded-2xl p-5">
                              <div className="flex items-center justify-between border-b border-rose-100 pb-3 mb-3">
                                <span className="font-black text-rose-800 text-sm flex items-center gap-1.5">
                                  <span className="w-3.5 h-3.5 rounded-full bg-rose-600"></span>
                                  ĐỘI 2 — ÁO ĐỎ ({splitResult.team2.length} người)
                                </span>
                                <span className="text-[10px] text-rose-500 font-bold uppercase tracking-wider">
                                  Auto Áo Đỏ
                                </span>
                              </div>
                              <ul className="space-y-2">
                                {splitResult.team2.map((p, idx) => (
                                  <li
                                    key={p.id}
                                    className="bg-white/80 border border-rose-50 rounded-xl p-2.5 flex items-center justify-between"
                                  >
                                    <span className="font-bold text-slate-800">
                                      {idx + 1}. {p.name}
                                    </span>
                                    <span className="text-[10px] text-rose-500 font-semibold bg-rose-50/50 px-2 py-0.5 rounded-md">
                                      {p.role}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-24 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="font-semibold text-slate-600">Vui lòng thêm hoặc chọn lịch trình tập luyện</p>
          </div>
        )}
      </div>

      {/* Add Session Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div
            className={`rounded-2xl max-w-md w-full shadow-2xl border overflow-hidden animate-in zoom-in-95 duration-150 ${
              theme === 'DARK_RED_BLACK' ? 'bg-neutral-950 border-neutral-800 text-neutral-100' : 'bg-white border-slate-100 text-slate-800'
            }`}
          >
            <div className={`p-4 text-white flex justify-between items-center ${theme === 'DARK_RED_BLACK' ? 'bg-red-700' : 'bg-blue-600'}`}>
              <h3 className="font-bold text-sm tracking-tight flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                Lập Lịch Trình FC BÌNH MINH
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className={`p-1 rounded-lg text-white/80 hover:text-white transition-colors ${theme === 'DARK_RED_BLACK' ? 'hover:bg-red-800' : 'hover:bg-blue-700'}`}
              >
                <RotateCcw className="w-4 h-4 rotate-45" />
              </button>
            </div>

            {/* TAB SELECTION INSIDE MODAL */}
            <div className="flex border-b border-neutral-200 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setScheduleType('SINGLE')}
                className={`flex-1 py-2.5 text-xs font-bold border-b-2 transition-all ${
                  scheduleType === 'SINGLE'
                    ? theme === 'DARK_RED_BLACK'
                      ? 'border-red-500 text-red-400 bg-red-950/10'
                      : 'border-blue-600 text-blue-600 bg-blue-50/20'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                Trận Đấu Đơn
              </button>
              <button
                type="button"
                onClick={() => setScheduleType('BATCH')}
                className={`flex-1 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center justify-center gap-1 ${
                  scheduleType === 'BATCH'
                    ? theme === 'DARK_RED_BLACK'
                      ? 'border-red-500 text-red-400 bg-red-950/10'
                      : 'border-blue-600 text-blue-600 bg-blue-50/20'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Lập Lịch Hàng Ngày (T2 - T7)
              </button>
            </div>

            <form onSubmit={handleCreateSession} className="p-6 space-y-4">
              {scheduleType === 'SINGLE' ? (
                <>
                  <div>
                    <label className={`block text-xs font-semibold mb-1 ${theme === 'DARK_RED_BLACK' ? 'text-neutral-400' : 'text-slate-500'}`}>
                      Tiêu đề hoạt động
                    </label>
                    <input
                      type="text"
                      required
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Ví dụ: Trận đấu Thứ Ba (19h30)"
                      className={`w-full px-3 py-2 border rounded-xl text-xs focus:outline-none focus:ring-2 ${
                        theme === 'DARK_RED_BLACK'
                          ? 'bg-neutral-900 border-neutral-800 text-neutral-200 focus:ring-red-500'
                          : 'bg-white border-slate-200 focus:ring-blue-500'
                      }`}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${theme === 'DARK_RED_BLACK' ? 'text-neutral-400' : 'text-slate-500'}`}>
                        Ngày diễn ra
                      </label>
                      <input
                        type="date"
                        required
                        value={newDate}
                        onChange={(e) => setNewDate(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl text-xs focus:outline-none focus:ring-2 ${
                          theme === 'DARK_RED_BLACK'
                            ? 'bg-neutral-900 border-neutral-800 text-neutral-200 focus:ring-red-500'
                            : 'bg-white border-slate-200 focus:ring-blue-500'
                        }`}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${theme === 'DARK_RED_BLACK' ? 'text-neutral-400' : 'text-slate-500'}`}>
                        Giờ bắt đầu
                      </label>
                      <input
                        type="time"
                        required
                        value={newTime}
                        onChange={(e) => setNewTime(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl text-xs focus:outline-none focus:ring-2 ${
                          theme === 'DARK_RED_BLACK'
                            ? 'bg-neutral-900 border-neutral-800 text-neutral-200 focus:ring-red-500'
                            : 'bg-white border-slate-200 focus:ring-blue-500'
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={`block text-xs font-semibold mb-1 ${theme === 'DARK_RED_BLACK' ? 'text-neutral-400' : 'text-slate-500'}`}>
                      Sân bãi / Địa điểm
                    </label>
                    <input
                      type="text"
                      required
                      value={newVenue}
                      onChange={(e) => setNewVenue(e.target.value)}
                      placeholder="Ví dụ: Sân bóng Đầm Hồng"
                      className={`w-full px-3 py-2 border rounded-xl text-xs focus:outline-none focus:ring-2 ${
                        theme === 'DARK_RED_BLACK'
                          ? 'bg-neutral-900 border-neutral-800 text-neutral-200 focus:ring-red-500'
                          : 'bg-white border-slate-200 focus:ring-blue-500'
                      }`}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className={`p-3 rounded-xl border text-[11px] leading-relaxed ${
                    theme === 'DARK_RED_BLACK' ? 'bg-red-950/20 border-red-900/30 text-neutral-300' : 'bg-amber-50 border-amber-100 text-amber-800'
                  }`}>
                    <span className="font-bold block mb-1">💡 Tự Động Lập Lịch Trình Hàng Ngày:</span>
                    Hệ thống sẽ tự động khởi tạo lịch đá liên tục từ Thứ Hai đến Thứ Bảy cho số tuần được chọn, bắt đầu từ ngày bắt đầu mà không giới hạn (tự động bỏ qua các ngày Chủ Nhật).
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${theme === 'DARK_RED_BLACK' ? 'text-neutral-400' : 'text-slate-500'}`}>
                        Ngày bắt đầu từ *
                      </label>
                      <input
                        type="date"
                        required
                        value={batchStartDate}
                        onChange={(e) => setBatchStartDate(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl text-xs focus:outline-none focus:ring-2 ${
                          theme === 'DARK_RED_BLACK'
                            ? 'bg-neutral-900 border-neutral-800 text-neutral-200 focus:ring-red-500'
                            : 'bg-white border-slate-200 focus:ring-blue-500'
                        }`}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-semibold mb-1 ${theme === 'DARK_RED_BLACK' ? 'text-neutral-400' : 'text-slate-500'}`}>
                        Số tuần lập lịch *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        max="52"
                        value={batchWeeks}
                        onChange={(e) => setBatchWeeks(Number(e.target.value))}
                        className={`w-full px-3 py-2 border rounded-xl text-xs focus:outline-none focus:ring-2 ${
                          theme === 'DARK_RED_BLACK'
                            ? 'bg-neutral-900 border-neutral-800 text-neutral-200 focus:ring-red-500'
                            : 'bg-white border-slate-200 focus:ring-blue-500'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-1">
                      <label className={`block text-xs font-semibold mb-1 ${theme === 'DARK_RED_BLACK' ? 'text-neutral-400' : 'text-slate-500'}`}>
                        Giờ đá auto
                      </label>
                      <input
                        type="time"
                        required
                        value={batchTime}
                        onChange={(e) => setBatchTime(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl text-xs focus:outline-none focus:ring-2 ${
                          theme === 'DARK_RED_BLACK'
                            ? 'bg-neutral-900 border-neutral-800 text-neutral-200 focus:ring-red-500'
                            : 'bg-white border-slate-200 focus:ring-blue-500'
                        }`}
                      />
                    </div>
                    <div className="col-span-2">
                      <label className={`block text-xs font-semibold mb-1 ${theme === 'DARK_RED_BLACK' ? 'text-neutral-400' : 'text-slate-500'}`}>
                        Sân bãi mặc định
                      </label>
                      <input
                        type="text"
                        required
                        value={batchVenue}
                        onChange={(e) => setBatchVenue(e.target.value)}
                        className={`w-full px-3 py-2 border rounded-xl text-xs focus:outline-none focus:ring-2 ${
                          theme === 'DARK_RED_BLACK'
                            ? 'bg-neutral-900 border-neutral-800 text-neutral-200 focus:ring-red-500'
                            : 'bg-white border-slate-200 focus:ring-blue-500'
                        }`}
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className={`px-4 py-2 border rounded-xl font-semibold text-xs transition-colors ${
                    theme === 'DARK_RED_BLACK'
                      ? 'border-neutral-800 text-neutral-400 hover:bg-neutral-900'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className={`font-semibold text-xs px-4 py-2 rounded-xl shadow-md transition-colors text-white ${
                    theme === 'DARK_RED_BLACK'
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {scheduleType === 'SINGLE' ? 'Tạo Buổi Tập' : 'Bắt Đầu Lập Lịch Trình'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Auto-Fine Preview Modal */}
      {finePreview && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-amber-500 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-sm tracking-tight flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 animate-pulse" />
                Tổng Hợp Vi Phạm Hệ Thống (Auto-Fine)
              </h3>
              <button
                onClick={() => setFinePreview(null)}
                className="hover:bg-amber-600 p-1 rounded-lg text-white/80 hover:text-white transition-colors text-xs font-bold"
              >
                Hủy
              </button>
            </div>

            <div className="p-6">
              <p className="text-xs text-slate-500 mb-4">
                Hệ thống tự động phát hiện các vi phạm quy định sau đây của buổi tập hôm nay. Xác nhận để ghi danh phạt vào cơ sở dữ liệu:
              </p>

              <div className="space-y-2 max-h-[250px] overflow-y-auto mb-4 pr-1">
                {finePreview.map((fine, idx) => (
                  <div key={idx} className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-slate-800 block">{fine.memberName}</span>
                      <span className="text-slate-500 font-medium text-[10px] block">{fine.notes}</span>
                    </div>
                    <span className="font-bold text-rose-600 font-mono">
                      +{fine.amount.toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setFinePreview(null)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 font-semibold text-xs transition-colors"
                >
                  Điều chỉnh lại
                </button>
                <button
                  onClick={handleConfirmFines}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-md transition-colors"
                >
                  Xác Nhận & Khóa Điểm Danh
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
