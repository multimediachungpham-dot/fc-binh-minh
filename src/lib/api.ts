import { Member, Session, Fine, FundTransaction } from '../types';

const API_BASE = '/api';

export interface AuthUser {
  username: string;
  role: 'ADMIN' | 'MODERATOR' | 'MEMBER';
  memberId?: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface EmailLog {
  id: string;
  timestamp: string;
  to: string;
  subject: string;
  html: string;
  status: string;
  messageId?: string;
  error?: string;
}

// Get the stored JWT token
export function getToken(): string | null {
  return localStorage.getItem('fc_binhminh_token');
}

// Get the stored User profile
export function getStoredUser(): AuthUser | null {
  const userJson = localStorage.getItem('fc_binhminh_user');
  if (!userJson) return null;
  try {
    return JSON.parse(userJson);
  } catch {
    return null;
  }
}

// Create fetch headers with Auth token
function getHeaders(extraHeaders: Record<string, string> = {}): Record<string, string> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...extraHeaders,
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export const api = {
  // Auth APIs
  async login(username: string, password: string): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Đăng nhập không thành công.');
    }
    const data: AuthResponse = await res.json();
    localStorage.setItem('fc_binhminh_token', data.token);
    localStorage.setItem('fc_binhminh_user', JSON.stringify(data.user));
    return data;
  },

  async registerPlayer(memberId: string, phone: string, password: string): Promise<void> {
    const res = await fetch(`${API_BASE}/auth/register-player`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ memberId, phone, password }),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Đăng ký tài khoản không thành công.');
    }
  },

  logout(): void {
    localStorage.removeItem('fc_binhminh_token');
    localStorage.removeItem('fc_binhminh_user');
  },

  // Members APIs
  async getMembers(): Promise<Member[]> {
    const res = await fetch(`${API_BASE}/members`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Không thể tải danh sách cầu thủ.');
    return res.json();
  },

  async createMember(member: Omit<Member, 'id' | 'joinedDate'>): Promise<Member> {
    const res = await fetch(`${API_BASE}/members`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(member),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Không thể thêm cầu thủ.');
    }
    return res.json();
  },

  async updateMember(id: string, member: Partial<Member>): Promise<Member> {
    const res = await fetch(`${API_BASE}/members/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(member),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Không thể cập nhật thông tin cầu thủ.');
    }
    return res.json();
  },

  async deleteMember(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/members/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Không thể xóa cầu thủ.');
    }
  },

  // Sessions APIs
  async getSessions(): Promise<Session[]> {
    const res = await fetch(`${API_BASE}/sessions`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Không thể tải danh sách lịch thi đấu.');
    return res.json();
  },

  async createSession(session: Omit<Session, 'id' | 'attendance'>): Promise<Session> {
    const res = await fetch(`${API_BASE}/sessions`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(session),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Không thể tạo buổi tập mới.');
    }
    return res.json();
  },

  async createMultipleSessions(sessions: Session[]): Promise<void> {
    const res = await fetch(`${API_BASE}/sessions/batch`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ sessions }),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Không thể lập lịch trình tự động.');
    }
  },

  async updateSession(id: string, session: Session): Promise<Session> {
    const res = await fetch(`${API_BASE}/sessions/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(session),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Không thể cập nhật buổi tập.');
    }
    return res.json();
  },

  async deleteSession(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/sessions/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Không thể xóa buổi tập.');
    }
  },

  // Fines APIs
  async getFines(): Promise<Fine[]> {
    const res = await fetch(`${API_BASE}/fines`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Không thể tải danh sách vi phạm.');
    return res.json();
  },

  async createFines(fines: Omit<Fine, 'id'>[] | Omit<Fine, 'id'>): Promise<Fine[]> {
    const res = await fetch(`${API_BASE}/fines`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(fines),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Không thể tạo khoản phạt.');
    }
    return res.json();
  },

  async updateFine(id: string, fine: Partial<Fine>): Promise<Fine> {
    const res = await fetch(`${API_BASE}/fines/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(fine),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Không thể cập nhật trạng thái phạt.');
    }
    return res.json();
  },

  async deleteFine(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/fines/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Không thể xóa khoản phạt.');
    }
  },

  // Transactions APIs
  async getTransactions(): Promise<FundTransaction[]> {
    const res = await fetch(`${API_BASE}/transactions`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Không thể tải sổ thu chi.');
    return res.json();
  },

  async createTransaction(transaction: Omit<FundTransaction, 'id'>): Promise<FundTransaction> {
    const res = await fetch(`${API_BASE}/transactions`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(transaction),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Không thể thêm giao dịch mới.');
    }
    return res.json();
  },

  async deleteTransaction(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/transactions/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Không thể xóa giao dịch.');
    }
  },

  // Email APIs
  async getEmailLogs(): Promise<EmailLog[]> {
    const res = await fetch(`${API_BASE}/email/logs`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Không thể tải danh sách nhật ký email.');
    return res.json();
  },

  async sendEmail(to: string, subject: string, html: string): Promise<{ success: boolean; simulated: boolean; message?: string }> {
    const res = await fetch(`${API_BASE}/email/send`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ to, subject, html }),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Không thể gửi email.');
    }
    return res.json();
  },
};
