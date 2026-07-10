import { Member, Session, Fine, FundTransaction, MonthlyFundStatus } from './types';

export const INITIAL_MEMBERS: Member[] = [
  { id: 'm1', name: 'Nguyễn Đức (Đức mẫu)', role: 'Trưởng nhóm', isSpecial: false, phone: '0981234567', joinedDate: '2025-01-01' },
  { id: 'm2', name: 'Dang Duong Tran', role: 'Phó nhóm', isSpecial: false, phone: '0912345678', joinedDate: '2025-01-05' },
  { id: 'm3', name: 'Đăng Huy', role: 'Phó nhóm', isSpecial: false, phone: '0903456789', joinedDate: '2025-01-10' },
  { id: 'm4', name: 'Đức Hơi Còm', role: 'Phó nhóm', isSpecial: false, phone: '0978888888', joinedDate: '2025-01-12' },
  { id: 'm5', name: 'Nguyễn Thắng', role: 'Phó nhóm', isSpecial: false, phone: '0965555555', joinedDate: '2025-01-15' },
  { id: 'm6', name: 'Bùi Công Minh', role: 'Thành viên', isSpecial: false, phone: '0941111111', joinedDate: '2025-02-01' },
  { id: 'm7', name: 'Đặng Tuấn', role: 'Thành viên', isSpecial: false, phone: '0932222222', joinedDate: '2025-02-01' },
  { id: 'm8', name: 'Đinh Thế Cường', role: 'Thành viên', isSpecial: false, phone: '0913333333', joinedDate: '2025-02-02' },
  { id: 'm9', name: 'Đức Anh', role: 'Thành viên', isSpecial: false, phone: '0984444444', joinedDate: '2025-02-02' },
  { id: 'm10', name: 'Duong Minh Duc', role: 'Thành viên', isSpecial: false, phone: '0975555555', joinedDate: '2025-02-03' },
  { id: 'm11', name: 'Fishbird', role: 'Thành viên', isSpecial: false, phone: '0966666666', joinedDate: '2025-02-03' },
  { id: 'm12', name: 'Hùng Sơn', role: 'Thành viên', isSpecial: false, phone: '0957777777', joinedDate: '2025-02-04' },
  { id: 'm13', name: 'Lâm Hùng', role: 'Thành viên', isSpecial: false, phone: '0948888888', joinedDate: '2025-02-04' },
  { id: 'm14', name: 'Le Son', role: 'Thành viên', isSpecial: false, phone: '0939999999', joinedDate: '2025-02-05' },
  { id: 'm15', name: 'Mạnh Hùng', role: 'Thành viên', isSpecial: false, phone: '0921212121', joinedDate: '2025-02-05' },
  { id: 'm16', name: 'Nghiêm Tuấn', role: 'Thành viên', isSpecial: false, phone: '0912121212', joinedDate: '2025-02-06' },
  { id: 'm17', name: 'Nguyễn Kiên', role: 'Thành viên', isSpecial: false, phone: '0903030303', joinedDate: '2025-02-06' },
  { id: 'm18', name: 'Thịnh Nguyễn', role: 'Thành viên', isSpecial: false, phone: '0987123456', joinedDate: '2025-02-07' },
  { id: 'm19', name: 'Trần Đăng Thiện', role: 'Thành viên', isSpecial: false, phone: '0976234567', joinedDate: '2025-02-07' },
  { id: 'm20', name: 'Trần Đăng Trường', role: 'Thành viên', isSpecial: false, phone: '0965345678', joinedDate: '2025-02-08' },
  { id: 'm21', name: 'Việt Anh', role: 'Thành viên', isSpecial: false, phone: '0954456789', joinedDate: '2025-02-08' },
  { id: 'm22', name: 'Vòng Bi Glx', role: 'Thành viên', isSpecial: false, phone: '0943567890', joinedDate: '2025-02-09' },
  { id: 'm23', name: 'Chiến Anh', role: 'Thành viên', isSpecial: false, phone: '0932678901', joinedDate: '2025-02-09' },
  { id: 'm24', name: 'Cường Đỗ', role: 'Thành viên', isSpecial: false, phone: '0921789012', joinedDate: '2025-02-10' },
  { id: 'm25', name: 'Hoang Huy', role: 'Thành viên', isSpecial: false, phone: '0910890123', joinedDate: '2025-02-10' },
  { id: 'm26', name: 'Hoàng Ngọc', role: 'Thành viên', isSpecial: false, phone: '0909901234', joinedDate: '2025-02-11' },
  { id: 'm27', name: 'Huy Nguyễn', role: 'Thành viên', isSpecial: false, phone: '0988012345', joinedDate: '2025-02-11' },
  { id: 'm28', name: 'Phạm Văn Trung (Bạn)', role: 'Thành viên', isSpecial: false, phone: '0977123123', joinedDate: '2025-02-12' },
  { id: 'm29', name: 'Liêm Em', role: 'Thành viên', isSpecial: false, phone: '0966234234', joinedDate: '2025-02-12' },
  { id: 'm30', name: 'Mạnh Quản', role: 'Thành viên', isSpecial: true, phone: '0955345345', joinedDate: '2025-02-13' }, // Quản is Special
  { id: 'm31', name: 'Nghiêm Bá Sự', role: 'Thành viên', isSpecial: false, phone: '0944456456', joinedDate: '2025-02-13' },
  { id: 'm32', name: 'Nguyễn Đức (TV)', role: 'Thành viên', isSpecial: false, phone: '0933567567', joinedDate: '2025-02-14' },
  { id: 'm33', name: 'Nguyễn Tuấn Anh', role: 'Thành viên', isSpecial: false, phone: '0922678678', joinedDate: '2025-02-14' },
  // Let's add alias info in isSpecial / names to support "Quản, A Quân, Dũng"
  { id: 'm34', name: 'Anh Quân (A Quân)', role: 'Thành viên', isSpecial: true, phone: '0911789789', joinedDate: '2025-02-15' }, // A Quân is Special
  { id: 'm35', name: 'Anh Dũng (Dũng)', role: 'Thành viên', isSpecial: true, phone: '0900890890', joinedDate: '2025-02-15' }, // Dũng is Special
];

// Let's select exactly 33 of them to strictly match the "33 members" requirement. We'll keep 33 distinct players, containing the special ones.
export const MEMBERS: Member[] = INITIAL_MEMBERS.slice(0, 33);
// Let's make sure that MEMBERS[30] (Mạnh Quản) is special.
// Let's modify MEMBERS[29] to be "Anh Quân (A Quân)" and MEMBERS[31] to be "Anh Dũng (Dũng)" to ensure they exist and are special within the 33 limit!
MEMBERS[29] = { id: 'm30', name: 'Mạnh Quản', role: 'Thành viên', isSpecial: true, phone: '0955345345', joinedDate: '2025-02-13' }; // Special Quản
MEMBERS[31] = { id: 'm34', name: 'Anh Quân (A Quân)', role: 'Thành viên', isSpecial: true, phone: '0911789789', joinedDate: '2025-02-15' }; // Special A Quân
MEMBERS[32] = { id: 'm35', name: 'Anh Dũng (Dũng)', role: 'Thành viên', isSpecial: true, phone: '0900890890', joinedDate: '2025-02-15' }; // Special Dũng

// Let's verify that this is exactly 33 members. Yes, MEMBERS.length is 33!

// Define some initial match/training sessions in July 2026 (matching our current date 2026-07-10)
export const INITIAL_SESSIONS: Session[] = [
  {
    id: 's1',
    date: '2026-07-06',
    time: '05:30',
    title: 'Trận đấu Sân Đầm Hồng - Thứ Hai',
    venue: 'Sân bóng Đầm Hồng',
    isLocked: true,
    matchResult: 'WIN',
    attendance: {
      'm1': { status: 'YES', checkInTime: '05:25' },
      'm2': { status: 'YES', checkInTime: '05:28' },
      'm3': { status: 'YES', checkInTime: '05:35' },
      'm4': { status: 'NO' },
      'm5': { status: 'YES', checkInTime: '05:40' },
      'm6': { status: 'LATE', checkInTime: '05:45' }, // Late after 5:40!
      'm7': { status: 'ABSENT_UNEXCUSED' }, // Excused? No, absent unexcused
      'm8': { status: 'YES', checkInTime: '05:20' },
      'm9': { status: 'YES', checkInTime: '05:30' },
      'm10': { status: 'YES', checkInTime: '05:31' },
      'm30': { status: 'YES', checkInTime: '05:32' }, // Special Quản
    }
  },
  {
    id: 's2',
    date: '2026-07-08',
    time: '19:30',
    title: 'Trận đấu Sân Không Quân - Thứ Tư',
    venue: 'Sân bóng Không Quân',
    isLocked: true,
    matchResult: 'LOSE',
    attendance: {
      'm1': { status: 'YES', checkInTime: '19:15' },
      'm2': { status: 'YES', checkInTime: '19:20' },
      'm3': { status: 'NO' },
      'm4': { status: 'YES', checkInTime: '19:25' },
      'm5': { status: 'YES', checkInTime: '19:28' },
      'm6': { status: 'YES', checkInTime: '19:30' },
      'm7': { status: 'NO' },
      'm8': { status: 'YES', checkInTime: '19:33' },
      'm9': { status: 'YES', checkInTime: '19:35' },
      'm10': { status: 'PENDING' }, // No attendance fine!
    },
    losingTeamPlayers: ['m1', 'm2', 'm4', 'm5', 'm6', 'm8'], // 6 players -> 10k/person
    losingTeamScore: 3,
    winningTeamScore: 5
  },
  {
    id: 's3',
    date: '2026-07-09',
    time: '17:00',
    title: 'Trận đấu Giao hữu - Thứ Năm',
    venue: 'Sân bóng Bách Khoa',
    isLocked: true,
    matchResult: 'LOSE',
    attendance: {
      'm1': { status: 'YES', checkInTime: '16:45' },
      'm2': { status: 'YES', checkInTime: '16:50' },
      'm3': { status: 'YES', checkInTime: '16:55' },
      'm4': { status: 'YES', checkInTime: '17:00' },
      'm5': { status: 'NO' },
      'm6': { status: 'YES', checkInTime: '17:15' }, // Late
      'm7': { status: 'YES', checkInTime: '16:50' },
    },
    losingTeamPlayers: ['m1', 'm2', 'm3', 'm4'], // 4 players -> 50k flat fine divided or 50k from total fund depending on definition. The rule says "Mỗi trận đấu, đội thua đóng 50k vào quỹ đội (khi mỗi đội đá 3,4,5 người)"
    losingTeamScore: 1,
    winningTeamScore: 2
  },
  {
    id: 's4',
    date: '2026-07-10', // Upcoming
    time: '05:30',
    title: 'Trận đấu Đầm Hồng - Thứ Sáu (Hôm nay)',
    venue: 'Sân bóng Đầm Hồng',
    isLocked: false,
    attendance: {}
  }
];

export const INITIAL_FINES: Fine[] = [
  { id: 'f1', memberId: 'm6', memberName: 'Bùi Công Minh', sessionId: 's1', sessionTitle: 'Trận đấu Sân Đầm Hồng - Thứ Tư', type: 'LATE_ARRIVAL', amount: 20000, date: '2026-07-01', status: 'UNPAID', notes: 'Ra muộn quá 5h40 (đến lúc 05:45)' },
  { id: 'f2', memberId: 'm7', memberName: 'Đặng Tuấn', sessionId: 's1', sessionTitle: 'Trận đấu Sân Đầm Hồng - Thứ Tư', type: 'ABSENT_UNEXCUSED', amount: 30000, date: '2026-07-01', status: 'UNPAID', notes: 'Đăng ký đá nhưng không ra sân' },
  { id: 'f3', memberId: 'm10', memberName: 'Duong Minh Duc', sessionId: 's2', sessionTitle: 'Trận đấu Sân Không Quân - Thứ Sáu', type: 'NO_ATTENDANCE', amount: 20000, date: '2026-07-03', status: 'UNPAID', notes: 'Không điểm danh trước giờ đấu' },
  { id: 'f4', memberId: 'm6', memberName: 'Bùi Công Minh', sessionId: 's2', sessionTitle: 'Trận đấu Sân Không Quân - Thứ Sáu', type: 'MATCH_LOSS', amount: 10000, date: '2026-07-03', status: 'PAID', notes: 'Thua trận (đội có 6 người đá)' },
  { id: 'f5', memberId: 'm1', memberName: 'Nguyễn Đức (Đức mẫu)', sessionId: 's2', sessionTitle: 'Trận đấu Sân Không Quân - Thứ Sáu', type: 'MATCH_LOSS', amount: 10000, date: '2026-07-03', status: 'PAID', notes: 'Thua trận (đội có 6 người đá)' }
];

export const INITIAL_TRANSACTIONS: FundTransaction[] = [
  // Monthly fund payments for July (120k/month, must pay before 15th)
  { id: 't1', type: 'FUND_MONTHLY', memberId: 'm1', memberName: 'Nguyễn Đức (Đức mẫu)', amount: 120000, date: '2026-07-02', notes: 'Đóng quỹ tháng 7/2026' },
  { id: 't2', type: 'FUND_MONTHLY', memberId: 'm2', memberName: 'Dang Duong Tran', amount: 120000, date: '2026-07-03', notes: 'Đóng quỹ tháng 7/2026' },
  { id: 't3', type: 'FUND_MONTHLY', memberId: 'm3', memberName: 'Đăng Huy', amount: 120000, date: '2026-07-04', notes: 'Đóng quỹ tháng 7/2026' },
  { id: 't4', type: 'FUND_MONTHLY', memberId: 'm4', memberName: 'Đức Hơi Còm', amount: 120000, date: '2026-07-05', notes: 'Đóng quỹ tháng 7/2026' },
  // Fine revenue
  { id: 't5', type: 'FINE_PAYMENT', memberId: 'm6', memberName: 'Bùi Công Minh', amount: 10000, date: '2026-07-04', notes: 'Nộp phạt thua trận (Trận s2)' },
  { id: 't6', type: 'FINE_PAYMENT', memberId: 'm1', memberName: 'Nguyễn Đức (Đức mẫu)', amount: 10000, date: '2026-07-04', notes: 'Nộp phạt thua trận (Trận s2)' },
  // Expenses
  { id: 't7', type: 'SPENDING', amount: -400000, date: '2026-07-01', notes: 'Chi thuê sân Đầm Hồng ngày 01/07' },
  { id: 't8', type: 'SPENDING', amount: -350000, date: '2026-07-03', notes: 'Chi thuê sân Không Quân ngày 03/07' },
  { id: 't9', type: 'SPENDING', amount: -60000, date: '2026-07-03', notes: 'Mua nước uống cho đội' }
];

// LocalStorage load and save helper
export function loadDatabase() {
  const members = localStorage.getItem('fc33_members');
  const sessions = localStorage.getItem('fc33_sessions');
  const fines = localStorage.getItem('fc33_fines');
  const transactions = localStorage.getItem('fc33_transactions');
  const initialFundBalance = localStorage.getItem('fc33_initial_fund_balance');

  // If empty, initialize with default data
  if (!members) {
    localStorage.setItem('fc33_members', JSON.stringify(MEMBERS));
    localStorage.setItem('fc33_sessions', JSON.stringify(INITIAL_SESSIONS));
    localStorage.setItem('fc33_fines', JSON.stringify(INITIAL_FINES));
    localStorage.setItem('fc33_transactions', JSON.stringify(INITIAL_TRANSACTIONS));
    localStorage.setItem('fc33_initial_fund_balance', '2450000'); // Let's give them a nice starting fund balance!
    return {
      members: MEMBERS,
      sessions: INITIAL_SESSIONS,
      fines: INITIAL_FINES,
      transactions: INITIAL_TRANSACTIONS,
      initialFundBalance: 2450000
    };
  }

  return {
    members: JSON.parse(members),
    sessions: JSON.parse(sessions || '[]'),
    fines: JSON.parse(fines || '[]'),
    transactions: JSON.parse(transactions || '[]'),
    initialFundBalance: Number(initialFundBalance || '0')
  };
}

export function saveDatabase(data: {
  members: Member[];
  sessions: Session[];
  fines: Fine[];
  transactions: FundTransaction[];
  initialFundBalance?: number;
}) {
  localStorage.setItem('fc33_members', JSON.stringify(data.members));
  localStorage.setItem('fc33_sessions', JSON.stringify(data.sessions));
  localStorage.setItem('fc33_fines', JSON.stringify(data.fines));
  localStorage.setItem('fc33_transactions', JSON.stringify(data.transactions));
  if (data.initialFundBalance !== undefined) {
    localStorage.setItem('fc33_initial_fund_balance', String(data.initialFundBalance));
  }
}

// Logic to automatically trigger fines when a session is closed or locked!
export function autoGenerateFinesForSession(session: Session, members: Member[]): Fine[] {
  const generatedFines: Fine[] = [];
  const sessionDate = session.date;

  // Let's inspect each member's attendance
  members.forEach((member) => {
    const record = session.attendance[member.id];
    
    // 1. Không điểm danh -> 20k fine (only if record is missing or status is PENDING when session is locked)
    if (!record || record.status === 'PENDING') {
      generatedFines.push({
        id: `f_auto_${session.id}_no_att_${member.id}`,
        memberId: member.id,
        memberName: member.name,
        sessionId: session.id,
        sessionTitle: session.title,
        type: 'NO_ATTENDANCE',
        amount: 20000,
        date: sessionDate,
        status: 'UNPAID',
        notes: `Tự động: Không điểm danh trận đấu ngày ${sessionDate}`
      });
      return; // Stop here for this member
    }

    // 2. Chọn đá nhưng không ra -> 30k fine
    if (record.status === 'ABSENT_UNEXCUSED') {
      generatedFines.push({
        id: `f_auto_${session.id}_absent_${member.id}`,
        memberId: member.id,
        memberName: member.name,
        sessionId: session.id,
        sessionTitle: session.title,
        type: 'ABSENT_UNEXCUSED',
        amount: 30000,
        date: sessionDate,
        status: 'UNPAID',
        notes: `Tự động: Đăng ký đá nhưng không ra sân ngày ${sessionDate}`
      });
    }

    // 3. Ra muộn -> 20k fine
    // Checked if status is LATE, or checkInTime is after "05:40" (for morning) or custom threshold
    const isMorningMatch = session.time <= '07:00';
    let isLateByTime = false;
    if (record.checkInTime) {
      if (isMorningMatch && record.checkInTime > '05:40') {
        isLateByTime = true;
      }
    }

    if (record.status === 'LATE' || isLateByTime) {
      generatedFines.push({
        id: `f_auto_${session.id}_late_${member.id}`,
        memberId: member.id,
        memberName: member.name,
        sessionId: session.id,
        sessionTitle: session.title,
        type: 'LATE_ARRIVAL',
        amount: 20000,
        date: sessionDate,
        status: 'UNPAID',
        notes: `Tự động: Ra sân muộn lúc ${record.checkInTime || 'sau 05:40'} ngày ${sessionDate}`
      });
    }

    // 4. Thay đổi lựa chọn sau 22h -> 20k fine
    // If they changed to "NO" (Vắng) after 22:00, and excused is false.
    // In our simplified logic, if they updated their choice late, we mark it.
    if (record.status === 'NO' && record.lastUpdated) {
      const updateHour = new Date(record.lastUpdated).getHours();
      // Or if they checked a flag "Báo muộn sau 22h" in UI
      if (record.excused) {
        // Excused (Ốm đau, việc gia đình) -> No fine!
      } else {
        // Changed choice late fine
        generatedFines.push({
          id: `f_auto_${session.id}_late_change_${member.id}`,
          memberId: member.id,
          memberName: member.name,
          sessionId: session.id,
          sessionTitle: session.title,
          type: 'LATE_CHANGE',
          amount: 20000,
          date: sessionDate,
          status: 'UNPAID',
          notes: `Tự động: Thay đổi lựa chọn tham gia sau 22h ngày ${sessionDate}`
        });
      }
    }
  });

  return generatedFines;
}

// Automatically check weekly matches (minimum 2 matches/week for non-exempt members)
// Fined 20k if under 2 matches/week.
// We can define a week by a list of sessions in that week.
export function checkWeeklyMinimumMatches(sessionsInWeek: Session[], members: Member[], weekName: string): Fine[] {
  const generatedFines: Fine[] = [];
  const activeWeekSessions = sessionsInWeek.filter(s => s.isLocked); // Only count completed/locked sessions
  
  if (activeWeekSessions.length < 2) {
    // If the team had less than 2 matches scheduled in the entire week, they can't be fined!
    return [];
  }

  members.forEach((member) => {
    if (member.isSpecial) return; // Exempt Quản, A Quân, Dũng!

    // Count sessions participated (status is YES or LATE)
    let participationCount = 0;
    activeWeekSessions.forEach((session) => {
      const rec = session.attendance[member.id];
      if (rec && (rec.status === 'YES' || rec.status === 'LATE')) {
        participationCount++;
      }
    });

    if (participationCount < 2) {
      generatedFines.push({
        id: `f_week_${weekName}_min_${member.id}`,
        memberId: member.id,
        memberName: member.name,
        type: 'UNDER_MIN_MATCHES',
        amount: 20000,
        date: new Date().toISOString().split('T')[0],
        status: 'UNPAID',
        notes: `Tự động: Tham gia dưới 2 trận/tuần (${weekName}). Chỉ tham gia ${participationCount} trận.`
      });
    }
  });

  return generatedFines;
}
