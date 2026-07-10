export type MemberRole = 'Trưởng nhóm' | 'Phó nhóm' | 'Thành viên';

export interface Member {
  id: string;
  name: string;
  role: MemberRole;
  isSpecial: boolean; // Quản, A Quân, Dũng (exempt from minimum matches/week rules)
  phone: string;
  avatarUrl?: string;
  joinedDate: string;
}

export type AttendanceStatus = 'PENDING' | 'YES' | 'NO' | 'LATE' | 'ABSENT_UNEXCUSED';

export interface AttendanceRecord {
  status: AttendanceStatus;
  checkInTime?: string; // e.g. "05:42" or "19:35"
  lastUpdated?: string; // timestamp ISO string
  excused?: boolean; // Is excused (ốm đau, việc gia đình)
  excuseReason?: string;
}

export type MatchResult = 'WIN' | 'LOSE' | 'DRAW' | null;

export interface Session {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  title: string; // e.g. "Trận đấu thứ 3", "Lịch tập luyện sáng"
  venue: string; // Sân vận động
  isLocked: boolean; // Attendance locked after 22h
  matchResult?: MatchResult; // Helps calculate match loss fines
  attendance: Record<string, AttendanceRecord>; // memberId -> Record
  losingTeamPlayers?: string[]; // IDs of players in losing team (to charge 50k total or 10k/person)
  losingTeamScore?: number;
  winningTeamScore?: number;
}

export type FineType =
  | 'LATE_CHANGE'       // Thay đổi lựa chọn sau 22h (20k)
  | 'NO_ATTENDANCE'     // Không điểm danh (20k)
  | 'ABSENT_UNEXCUSED'  // Chọn đá mà không ra (30k)
  | 'LATE_ARRIVAL'      // Ra muộn quá 5h40 (20k)
  | 'UNDER_MIN_MATCHES' // Tham gia dưới 2 trận/tuần (20k)
  | 'MATCH_LOSS'        // Phạt đội thua (50k chia đều hoặc 10k/người)
  | 'LATE_FUND_PAYMENT' // Đóng quỹ muộn sau ngày 15 (20k)
  | 'CUSTOM';           // Phạt khác

export interface Fine {
  id: string;
  memberId: string;
  memberName: string;
  sessionId?: string;
  sessionTitle?: string;
  type: FineType;
  amount: number; // VND
  date: string; // YYYY-MM-DD
  status: 'UNPAID' | 'PAID';
  notes?: string;
}

export type TransactionType =
  | 'FUND_MONTHLY'  // Nộp quỹ tháng 120k
  | 'FINE_PAYMENT'  // Nộp phạt
  | 'MATCH_LOSS'    // Nộp tiền thua trận
  | 'SPENDING'      // Chi tiêu đội bóng (nước, sân, bóng...)
  | 'OTHER_INCOME'; // Thu nhập khác

export interface FundTransaction {
  id: string;
  type: TransactionType;
  memberId?: string;
  memberName?: string;
  amount: number; // positive for income, negative for expense
  date: string; // YYYY-MM-DD
  notes: string;
}

export interface MonthlyFundStatus {
  memberId: string;
  memberName: string;
  monthsPaid: Record<string, boolean>; // e.g. "2026-07": true
}
