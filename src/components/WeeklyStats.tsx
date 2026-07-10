import React, { useState } from 'react';
import { Session, Member, Fine } from '../types';
import { Calendar, CheckCircle2, AlertCircle, ShieldAlert, Sparkles, UserCheck, Search, Info } from 'lucide-react';

interface WeeklyStatsProps {
  sessions: Session[];
  members: Member[];
  onAddFines: (fines: Fine[]) => void;
  isAdmin: boolean;
  theme?: 'LIGHT' | 'DARK_RED_BLACK';
}

// Helpers for grouping sessions by week
function getWeekNumber(d: Date): number {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

function getWeekRange(dateStr: string): { weekKey: string; label: string; start: Date; end: Date } {
  const date = new Date(dateStr);
  const day = date.getDay(); // 0 is Sun, 1 is Mon, etc.
  const diffToMon = date.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Monday-based week
  const monday = new Date(new Date(date).setDate(diffToMon));
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  const weekNum = getWeekNumber(monday);
  const year = monday.getFullYear();

  const formatDate = (d: Date) => {
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}`;
  };

  return {
    weekKey: `${year}-W${weekNum}`,
    label: `Tuần ${weekNum} (${formatDate(monday)} - ${formatDate(sunday)})`,
    start: monday,
    end: sunday
  };
}

export default function WeeklyStats({ sessions, members, onAddFines, isAdmin, theme = 'LIGHT' }: WeeklyStatsProps) {
  const [searchTerm, setSearchTerm] = useState('');

  // 1. Group all completed/locked sessions by week
  const weeksMap: Record<string, { label: string; sessions: Session[]; weekKey: string }> = {};

  // Sort sessions chronological to get weeks in order
  const sortedSessions = [...sessions].sort((a, b) => b.date.localeCompare(a.date));

  sortedSessions.forEach((session) => {
    const { weekKey, label } = getWeekRange(session.date);
    if (!weeksMap[weekKey]) {
      weeksMap[weekKey] = {
        label,
        weekKey,
        sessions: []
      };
    }
    weeksMap[weekKey].sessions.push(session);
  });

  const availableWeeks = Object.values(weeksMap);
  const [selectedWeekKey, setSelectedWeekKey] = useState<string>(
    availableWeeks[0]?.weekKey || ''
  );

  const selectedWeekData = weeksMap[selectedWeekKey];

  // If no weeks are found yet, let's create a placeholder for the current week
  const currentWeekInfo = getWeekRange(new Date().toISOString().split('T')[0]);

  const activeWeekKey = selectedWeekKey || currentWeekInfo.weekKey;
  const activeWeekSessions = selectedWeekData?.sessions || [];
  const activeWeekLabel = selectedWeekData?.label || currentWeekInfo.label;

  // 2. Compute attendance count for each member in the selected week
  const memberWeeklyStats = members.map((member) => {
    // Only count locked/completed sessions
    const completedSessions = activeWeekSessions.filter((s) => s.isLocked);
    
    let playedCount = 0;
    const matchHistory: { sessionTitle: string; date: string; status: string }[] = [];

    activeWeekSessions.forEach((session) => {
      const attendance = session.attendance[member.id];
      const isPlayed = attendance && (attendance.status === 'YES' || attendance.status === 'LATE');
      if (isPlayed) {
        playedCount++;
      }
      matchHistory.push({
        sessionTitle: session.title,
        date: session.date,
        status: attendance?.status || 'PENDING'
      });
    });

    const meetsTarget = playedCount >= 2;
    const isExempt = member.isSpecial; // Exempted from the minimum matches/week rules

    return {
      member,
      playedCount,
      meetsTarget,
      isExempt,
      matchHistory
    };
  });

  // Filter based on search
  const filteredMemberStats = memberWeeklyStats.filter((stat) =>
    stat.member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    stat.member.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Trigger fine generation for members with < 2 matches in this week
  const handleApplyWeeklyFines = () => {
    const completedSessionsCount = activeWeekSessions.filter(s => s.isLocked).length;
    if (completedSessionsCount < 2) {
      alert(`Tuần này mới chỉ hoàn thành ${completedSessionsCount} trận đấu. Đội bóng quy định tối thiểu phải có ít nhất 2 trận đấu diễn ra trong tuần để tính phạt.`);
      return;
    }

    const confirmFine = window.confirm(
      `Hệ thống sẽ quét toàn bộ 33 thành viên trong ${activeWeekLabel}.\nNhững thành viên không đặc cách và tham gia DƯỚI 2 trận sẽ bị phạt 20.000đ.\nBạn có chắc chắn muốn phát phạt?`
    );

    if (!confirmFine) return;

    const newFines: Fine[] = [];
    const todayStr = new Date().toISOString().split('T')[0];

    memberWeeklyStats.forEach((stat) => {
      if (!stat.isExempt && stat.playedCount < 2) {
        newFines.push({
          id: `f_weekly_${activeWeekKey}_${stat.member.id}_${Date.now()}`,
          memberId: stat.member.id,
          memberName: stat.member.name,
          type: 'UNDER_MIN_MATCHES',
          amount: 20000,
          date: todayStr,
          status: 'UNPAID',
          notes: `Tự động: Không tham gia đủ 2 trận/tuần (${activeWeekLabel}). Chỉ tham gia ${stat.playedCount} trận.`
        });
      }
    });

    if (newFines.length > 0) {
      onAddFines(newFines);
      alert(`Đã áp dụng phạt thành công cho ${newFines.length} thành viên vi phạm quy định 2 trận/tuần!`);
    } else {
      alert('Không phát hiện thành viên nào vi phạm quy định tuần này!');
    }
  };

  return (
    <div id="weekly-stats-panel" className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5 mb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-indigo-600" />
            Thống Kê Hoạt Động & Quy Định Trận/Tuần
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            FC Bình Minh đá hàng ngày (7 trận/tuần). Mỗi thành viên phải tham gia ít nhất 2 trận/tuần để duy trì quỹ hoạt động (ngoại trừ đặc cách).
          </p>
        </div>

        {/* Week Selector */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          {availableWeeks.length > 0 ? (
            <select
              value={selectedWeekKey}
              onChange={(e) => setSelectedWeekKey(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {availableWeeks.map((week) => (
                <option key={week.weekKey} value={week.weekKey}>
                  {week.label}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs bg-slate-100 px-3 py-1.5 rounded-xl text-slate-500 font-bold">
              {currentWeekInfo.label} (Tuần này)
            </span>
          )}

          {isAdmin && (
            <button
              onClick={handleApplyWeeklyFines}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Tự Động Tính Phạt Tuần
            </button>
          )}
        </div>
      </div>

      {/* Info Card */}
      <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 text-xs text-indigo-950 mb-6 flex gap-3">
        <Info className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold block text-indigo-900">Quy định điểm danh FC Bình Minh:</span>
          <p>
            • Tổng số trận đã lên lịch tuần này: <span className="font-bold text-indigo-700">{activeWeekSessions.length} trận</span> (Trong đó có <span className="font-bold text-indigo-700">{activeWeekSessions.filter(s => s.isLocked).length} trận đã đá xong</span>).
          </p>
          <p>
            • Thành viên <span className="font-semibold text-rose-700">chưa đặc cách</span> nếu thi đấu <span className="font-bold text-rose-700">dưới 2 trận/tuần</span> sẽ bị hệ thống cảnh báo và phạt <span className="font-bold text-rose-700">20.000đ</span> để đảm bảo sĩ số thi đấu hằng ngày.
          </p>
          <p>
            • Các trường hợp đặc cách (A Quân, Dũng, Mạnh Quản) được miễn trừ do điều kiện công việc / ban sự hỗ trợ đội bóng.
          </p>
        </div>
      </div>

      {/* Roster & Search */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-sm">Hiệu suất chuyên cần tuần này</h3>
          
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm kiếm thành viên..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-1.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-48"
            />
          </div>
        </div>

        {/* Member Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredMemberStats.map(({ member, playedCount, meetsTarget, isExempt, matchHistory }) => {
            return (
              <div
                key={member.id}
                className={`p-4 border rounded-2xl transition-all ${
                  isExempt
                    ? 'bg-slate-50 border-slate-150'
                    : meetsTarget
                    ? 'bg-emerald-50/25 border-emerald-100 hover:border-emerald-200'
                    : 'bg-rose-50/20 border-rose-100 hover:border-rose-200'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                      {member.name}
                      {isExempt && (
                        <span className="text-[9px] bg-slate-200 text-slate-700 font-bold px-1.5 py-0.5 rounded-md border border-slate-300">
                          Đặc cách
                        </span>
                      )}
                    </h4>
                    <span className="text-[10px] text-slate-400 block font-medium mt-0.5">
                      {member.role} • {member.phone}
                    </span>
                  </div>

                  {/* Status badge */}
                  <div>
                    {isExempt ? (
                      <span className="bg-slate-100 text-slate-500 text-[10px] font-bold px-2 py-1 rounded-lg">
                        Miễn trừ
                      </span>
                    ) : meetsTarget ? (
                      <span className="bg-emerald-50 text-emerald-600 border border-emerald-200/50 text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Đạt ({playedCount} trận)
                      </span>
                    ) : (
                      <span className="bg-rose-50 text-rose-600 border border-rose-200/50 text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 animate-pulse">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Phạt 20k ({playedCount}/2 trận)
                      </span>
                    )}
                  </div>
                </div>

                {/* Match participation list inside the week */}
                <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                  {matchHistory.length > 0 ? (
                    matchHistory.map((hist, i) => {
                      const isYes = hist.status === 'YES' || hist.status === 'LATE';
                      return (
                        <span
                          key={i}
                          title={`${hist.sessionTitle} (${hist.date}) - Trạng thái: ${hist.status}`}
                          className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                            isYes
                              ? 'bg-emerald-500 text-white'
                              : hist.status === 'NO'
                              ? 'bg-slate-100 text-slate-400'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          T{i+1}: {isYes ? 'Đá' : 'Nghỉ'}
                        </span>
                      );
                    })
                  ) : (
                    <span className="text-[10px] text-slate-400 italic">Chưa có trận đấu nào diễn ra tuần này.</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
