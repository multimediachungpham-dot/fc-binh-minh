import React, { useState, useEffect } from 'react';
import { api, AuthUser, EmailLog, getToken, getStoredUser } from '../lib/api';
import { Member } from '../types';
import { KeyRound, Mail, Settings, LogOut, LogIn, Server, UserCheck, RefreshCw, Send, CheckCircle2, AlertTriangle, ShieldCheck, Terminal, HelpCircle, FileCode2 } from 'lucide-react';

interface SystemSettingsProps {
  members: Member[];
  theme?: 'LIGHT' | 'DARK_RED_BLACK';
  onAuthChange: (user: AuthUser | null) => void;
  currentUser: AuthUser | null;
}

export default function SystemSettings({
  members,
  theme = 'LIGHT',
  onAuthChange,
  currentUser,
}: SystemSettingsProps) {
  // Auth Form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Player registration state
  const [showRegForm, setShowRegForm] = useState(false);
  const [regMemberId, setRegMemberId] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regSuccess, setRegSuccess] = useState('');
  const [regError, setRegError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  // Test Email state
  const [testTo, setTestTo] = useState('');
  const [testSubject, setTestSubject] = useState('Thông báo đóng phạt & Điểm danh trận đấu - FC BÌNH MINH');
  const [testBody, setTestBody] = useState('<p>Chào cầu thủ,</p><p>Hệ thống tự động FC Bình Minh xin thông báo nhắc nhở bạn kiểm tra và hoàn thành đóng phạt vi phạm nội quy ra sân muộn / nghỉ không phép tuần này trước buổi tập kế tiếp.</p><p>Chúc đội bóng luôn giữ vững tinh thần đoàn kết!</p>');
  const [emailSending, setEmailSending] = useState(false);
  const [emailStatus, setEmailStatus] = useState<{ success: boolean; simulated: boolean; message?: string } | null>(null);

  // Email Logs
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const isAdminOrMod = currentUser?.role === 'ADMIN' || currentUser?.role === 'MODERATOR';

  useEffect(() => {
    if (isAdminOrMod) {
      fetchEmailLogs();
    }
  }, [currentUser]);

  const fetchEmailLogs = async () => {
    setLoadingLogs(true);
    try {
      const logs = await api.getEmailLogs();
      setEmailLogs(logs);
    } catch {
      // Quiet fail if guest or unauthorized
    } finally {
      setLoadingLogs(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsLoggingIn(true);
    try {
      const data = await api.login(username, password);
      onAuthChange(data.user);
      setUsername('');
      setPassword('');
      alert(`Chào mừng quay trở lại, ${data.user.role === 'ADMIN' ? 'Thủ Quỹ' : data.user.role === 'MODERATOR' ? 'Ban Cán Sự' : 'Cầu Thủ'}!`);
    } catch (err: any) {
      setAuthError(err.message || 'Đăng nhập thất bại.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRegisterPlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess('');
    setIsRegistering(true);
    try {
      await api.registerPlayer(regMemberId, regPhone, regPassword);
      setRegSuccess('Đăng ký / đổi mật khẩu thành công! Giờ bạn có thể dùng số điện thoại và mật khẩu mới để đăng nhập.');
      setRegPhone('');
      setRegPassword('');
    } catch (err: any) {
      setRegError(err.message || 'Đăng ký tài khoản cầu thủ thất bại.');
    } finally {
      setIsRegistering(false);
    }
  };

  const handleLogout = () => {
    api.logout();
    onAuthChange(null);
    alert('Đã đăng xuất tài khoản.');
  };

  const handleSendTestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testTo) return;
    setEmailSending(true);
    setEmailStatus(null);
    try {
      // Build fully branded email HTML template
      const fullHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background-color: #ffffff;">
          <div style="background: linear-gradient(135deg, #1e3a8a, #3b82f6); padding: 24px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 24px; font-weight: 900; letter-spacing: 1px; text-transform: uppercase;">FC BÌNH MINH</h1>
            <p style="margin: 4px 0 0 0; font-size: 12px; opacity: 0.9;">Sân cỏ Đầm Hồng - Tinh thần chiến đấu sáng sớm</p>
          </div>
          <div style="padding: 24px; color: #334155; line-height: 1.6; font-size: 14px;">
            ${testBody}
            <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #f1f5f9; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #64748b; font-weight: bold;">HỆ THỐNG QUẢN LÝ TỰ ĐỘNG FC BÌNH MINH 2026</p>
            </div>
          </div>
        </div>
      `;

      const result = await api.sendEmail(testTo, testSubject, fullHtml);
      setEmailStatus(result);
      if (result.success) {
        alert(result.simulated ? 'Đã chạy mô phỏng gửi thư & lưu vào cơ sở dữ liệu!' : 'Đã gửi email thật thành công qua máy chủ SMTP!');
        fetchEmailLogs();
      } else {
        alert('Gửi email gặp sự cố: ' + result.message);
      }
    } catch (err: any) {
      alert('Gửi email thất bại: ' + err.message);
    } finally {
      setEmailSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* LEFT COLUMN: AUTHENTICATION & DEPLOYMENT INFORMATION */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* CARD 1: ACCOUNT CONTROL */}
        <div className={`p-6 rounded-2xl border shadow-sm transition-colors duration-200 ${
          theme === 'DARK_RED_BLACK' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-slate-100'
        }`}>
          <div className="flex items-center gap-2 mb-4">
            <KeyRound className={`w-5 h-5 ${theme === 'DARK_RED_BLACK' ? 'text-red-500' : 'text-blue-600'}`} />
            <h3 className={`font-black text-sm uppercase tracking-tight ${theme === 'DARK_RED_BLACK' ? 'text-neutral-100' : 'text-slate-800'}`}>
              Hệ Thống Phân Quyền & Đăng Nhập
            </h3>
          </div>

          {currentUser ? (
            // LOGGED IN VIEW
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className={`font-bold ${theme === 'DARK_RED_BLACK' ? 'text-neutral-200' : 'text-slate-800'}`}>
                    Đang Đăng Nhập Thành Công
                  </div>
                  <div>Tài khoản: <span className="font-semibold text-emerald-500">{currentUser.username}</span></div>
                  <div>Quyền hạn: <span className="font-bold uppercase bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded text-[10px]">
                    {currentUser.role === 'ADMIN' ? 'Thủ Quỹ (Tối Cao)' : currentUser.role === 'MODERATOR' ? 'Phó Nhóm (Quản Trị)' : 'Cầu Thủ (Cá Nhân)'}
                  </span></div>
                  {currentUser.memberId && (
                    <div>Liên kết cầu thủ: <span className="font-semibold text-slate-500">
                      {members.find(m => m.id === currentUser.memberId)?.name || 'Không tìm thấy'}
                    </span></div>
                  )}
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-4 rounded-xl shadow flex items-center justify-center gap-1.5 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Đăng Xuất Hệ Thống
              </button>
            </div>
          ) : (
            // LOGIN / REGISTRATION FORMS
            <div className="space-y-6">
              {!showRegForm ? (
                // STANDARD LOGIN
                <form onSubmit={handleLogin} className="space-y-3.5 text-xs">
                  <div>
                    <label className={`block font-semibold mb-1 ${theme === 'DARK_RED_BLACK' ? 'text-neutral-400' : 'text-slate-500'}`}>
                      Tài khoản (Số điện thoại cầu thủ hoặc "admin")
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Ví dụ: admin hoặc 0987654321"
                      className={`w-full px-3 py-2 border rounded-xl text-xs focus:outline-none focus:ring-2 ${
                        theme === 'DARK_RED_BLACK'
                          ? 'bg-neutral-950 border-neutral-800 text-neutral-200 focus:ring-red-500'
                          : 'bg-white border-slate-200 focus:ring-blue-500'
                      }`}
                    />
                  </div>

                  <div>
                    <label className={`block font-semibold mb-1 ${theme === 'DARK_RED_BLACK' ? 'text-neutral-400' : 'text-slate-500'}`}>
                      Mật khẩu đăng nhập
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Ví dụ: binhminh2026"
                      className={`w-full px-3 py-2 border rounded-xl text-xs focus:outline-none focus:ring-2 ${
                        theme === 'DARK_RED_BLACK'
                          ? 'bg-neutral-950 border-neutral-800 text-neutral-200 focus:ring-red-500'
                          : 'bg-white border-slate-200 focus:ring-blue-500'
                      }`}
                    />
                  </div>

                  {authError && (
                    <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl font-medium flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" />
                      {authError}
                    </div>
                  )}

                  <div className="flex flex-col gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={isLoggingIn}
                      className={`w-full py-2 px-4 text-white font-bold rounded-xl shadow flex items-center justify-center gap-1.5 transition-colors ${
                        theme === 'DARK_RED_BLACK' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
                      }`}
                    >
                      {isLoggingIn ? <RefreshCw className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                      Đăng Nhập Ngay
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowRegForm(true)}
                      className="w-full py-2 px-4 border border-slate-200 rounded-xl hover:bg-slate-50 font-semibold text-slate-600 text-center"
                    >
                      Đăng Ký Tài Khoản Cho Cầu Thủ Sân Cỏ
                    </button>
                  </div>

                  <div className="p-3 bg-indigo-50 border border-indigo-150 rounded-xl text-[11px] leading-relaxed text-indigo-700">
                    <span className="font-bold">💡 Hướng dẫn khám phá đầy đủ:</span>
                    <ul className="list-disc pl-4 mt-1 space-y-0.5">
                      <li>Tài khoản Thủ quỹ (Quản trị viên tối cao): <strong>admin</strong> / mật khẩu: <strong>binhminh2026</strong></li>
                      <li>Các cầu thủ trong đội có thể tự tạo tài khoản/mật khẩu cá nhân bên dưới để tự điểm danh!</li>
                    </ul>
                  </div>
                </form>
              ) : (
                // PLAYER SIGN UP
                <form onSubmit={handleRegisterPlayer} className="space-y-3.5 text-xs">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 mb-2">
                    <span className="font-bold block text-indigo-600 mb-0.5">📝 Đăng ký / Thay đổi mật khẩu cầu thủ:</span>
                    Hệ thống kiểm tra số điện thoại và tên cầu thủ trong danh sách cơ sở dữ liệu để liên kết.
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-500 mb-1">Chọn tên cầu thủ của bạn *</label>
                    <select
                      required
                      value={regMemberId}
                      onChange={(e) => setRegMemberId(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">-- Chọn tên từ danh sách (33 người) --</option>
                      {members.map(m => (
                        <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-500 mb-1">Xác minh Số điện thoại đã đăng ký *</label>
                    <input
                      type="text"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="Nhập chính xác SĐT của bạn"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-500 mb-1">Tạo mật khẩu đăng nhập mới *</label>
                    <input
                      type="password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Mật khẩu của riêng bạn"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none"
                    />
                  </div>

                  {regError && (
                    <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl font-semibold flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" />
                      {regError}
                    </div>
                  )}

                  {regSuccess && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-xl font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      {regSuccess}
                    </div>
                  )}

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowRegForm(false);
                        setRegError('');
                        setRegSuccess('');
                      }}
                      className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 font-bold"
                    >
                      Quay Lại
                    </button>
                    
                    <button
                      type="submit"
                      disabled={isRegistering}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl shadow flex items-center justify-center gap-1.5"
                    >
                      {isRegistering ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      Kích Hoạt Tài Khoản
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* CARD 2: PRODUCTION DEPLOYMENT GUIDE */}
        <div className={`p-6 rounded-2xl border shadow-sm transition-colors duration-200 ${
          theme === 'DARK_RED_BLACK' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-slate-100'
        }`}>
          <div className="flex items-center gap-2 mb-4">
            <Server className={`w-5 h-5 ${theme === 'DARK_RED_BLACK' ? 'text-red-500' : 'text-blue-600'}`} />
            <h3 className={`font-black text-sm uppercase tracking-tight ${theme === 'DARK_RED_BLACK' ? 'text-neutral-100' : 'text-slate-800'}`}>
              Hướng Dẫn Triển Khai Deployment
            </h3>
          </div>

          <div className="text-xs space-y-3.5 leading-relaxed text-slate-500 dark:text-neutral-400">
            <p>
              Ứng dụng quản lý FC Bình Minh đã được phát triển dưới dạng cấu trúc <strong>Full-Stack (Vite React + Express API)</strong> chạy tích hợp trong một container Docker độc lập, sẵn sàng deploy lên các nền tảng mây như Google Cloud Run, Heroku, Render hoặc VPS cá nhân.
            </p>

            <div className="border border-indigo-100 bg-indigo-50/20 p-3 rounded-xl space-y-2 font-mono text-[10px]">
              <span className="font-bold text-indigo-600 flex items-center gap-1">
                <FileCode2 className="w-3.5 h-3.5" />
                DOCKERFILE CONTAINERIZATION:
              </span>
              <pre className="overflow-x-auto whitespace-pre p-2 bg-slate-900 text-slate-100 rounded-lg">
{`FROM node:20-slim
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]`}
              </pre>
            </div>

            <div className="space-y-1.5">
              <span className={`font-bold block text-xs ${theme === 'DARK_RED_BLACK' ? 'text-neutral-300' : 'text-slate-800'}`}>
                🚀 Triển khai trên Google Cloud Run chỉ trong 1 lệnh:
              </span>
              <ol className="list-decimal pl-4 space-y-1">
                <li>Cài đặt Google Cloud SDK trên máy của bạn.</li>
                <li>Xác thực bằng lệnh <code>gcloud auth login</code>.</li>
                <li>Mở thư mục code này và chạy dòng lệnh sau:</li>
              </ol>
              <div className="bg-slate-900 text-emerald-400 p-2.5 rounded-lg font-mono text-[10px] overflow-x-auto">
                gcloud run deploy fc-binhminh-app --source . --port 3000 --allow-unauthenticated
              </div>
            </div>

            <div className="space-y-1.5">
              <span className={`font-bold block text-xs ${theme === 'DARK_RED_BLACK' ? 'text-neutral-300' : 'text-slate-800'}`}>
                💾 Độ bền bỉ dữ liệu:
              </span>
              <p>
                Dữ liệu được duy trì tự động an toàn trong tệp tin cơ sở dữ liệu <code>data/db.json</code> ở phân vùng máy chủ. Để đảm bảo không mất dữ liệu khi container khởi động lại trên đám mây, bạn có thể thiết lập Cloud Storage Mount hoặc lưu trữ trên Google Cloud SQL/Firestore.
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: SMTP SETTINGS & NOTIFICATION BOX & EMAIL LOGS */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* CARD 3: SMTP & NOTIFICATION TEST */}
        <div className={`p-6 rounded-2xl border shadow-sm transition-colors duration-200 ${
          theme === 'DARK_RED_BLACK' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-slate-100'
        }`}>
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-neutral-800 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Mail className={`w-5 h-5 ${theme === 'DARK_RED_BLACK' ? 'text-red-500' : 'text-blue-600'}`} />
              <h3 className={`font-black text-sm uppercase tracking-tight ${theme === 'DARK_RED_BLACK' ? 'text-neutral-100' : 'text-slate-800'}`}>
                Máy Chủ Gửi Thư SMTP & Thông Báo
              </h3>
            </div>

            {/* LIVE INTEGRATION INDICATOR */}
            <div className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-black px-2.5 py-1 rounded-full border border-emerald-200/50">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              SMTP Live Integration
            </div>
          </div>

          <div className="text-xs space-y-4">
            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200/50 text-amber-800 dark:text-amber-400 p-3 rounded-xl leading-relaxed">
              <span className="font-bold block mb-0.5">ℹ️ Hướng dẫn tích hợp SMTP Thật:</span>
              Mặc định, nếu bạn không cấu hình các biến môi trường SMTP trong mục cài đặt (Secrets), máy chủ sẽ tự động kích hoạt <strong>Mô phỏng (Simulation logs)</strong> để hiển thị giao diện email mà không bị lỗi. Hãy đặt các biến môi trường: <code>SMTP_HOST</code>, <code>SMTP_PORT</code>, <code>SMTP_USER</code>, <code>SMTP_PASS</code> để kích hoạt gửi thư thật 100% đến hộp thư Gmail của cầu thủ!
            </div>

            {isAdminOrMod ? (
              <form onSubmit={handleSendTestEmail} className="space-y-3">
                <span className={`font-bold block text-xs ${theme === 'DARK_RED_BLACK' ? 'text-neutral-300' : 'text-slate-800'}`}>
                  ✉️ Thử nghiệm Soạn và Gửi Thông báo:
                </span>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-0.5">Địa chỉ người nhận (To Email) *</label>
                  <input
                    type="email"
                    required
                    value={testTo}
                    onChange={(e) => setTestTo(e.target.value)}
                    placeholder="Địa chỉ email cầu thủ, ví dụ: phamvantrungx5@gmail.com"
                    className={`w-full px-3 py-2 border rounded-xl text-xs focus:outline-none focus:ring-2 ${
                      theme === 'DARK_RED_BLACK'
                        ? 'bg-neutral-950 border-neutral-800 text-neutral-200 focus:ring-red-500'
                        : 'bg-white border-slate-200 focus:ring-blue-500'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-0.5">Tiêu đề email (Subject) *</label>
                  <input
                    type="text"
                    required
                    value={testSubject}
                    onChange={(e) => setTestSubject(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl text-xs focus:outline-none focus:ring-2 ${
                      theme === 'DARK_RED_BLACK'
                        ? 'bg-neutral-950 border-neutral-800 text-neutral-200 focus:ring-red-500'
                        : 'bg-white border-slate-200 focus:ring-blue-500'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-0.5">Nội dung thư (HTML Template Body)</label>
                  <textarea
                    rows={4}
                    value={testBody}
                    onChange={(e) => setTestBody(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-xl text-xs font-mono focus:outline-none focus:ring-2 ${
                      theme === 'DARK_RED_BLACK'
                        ? 'bg-neutral-950 border-neutral-800 text-neutral-200 focus:ring-red-500'
                        : 'bg-white border-slate-200 focus:ring-blue-500'
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={emailSending}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-xl shadow flex items-center justify-center gap-1.5 transition-colors"
                >
                  {emailSending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Bắn Email Thông Báo Thật / Thử Nghiệm
                </button>

                {emailStatus && (
                  <div className={`p-3 rounded-xl border flex items-start gap-2 ${
                    emailStatus.success
                      ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
                      : 'bg-rose-50 border-rose-100 text-rose-800'
                  }`}>
                    <CheckCircle2 className={`w-4 h-4 flex-shrink-0 mt-0.5 ${emailStatus.success ? 'text-emerald-600' : 'text-rose-600'}`} />
                    <div>
                      <span className="font-bold">Trạng thái gửi:</span> {emailStatus.success ? 'Thực hiện thành công!' : 'Thất bại!'}
                      <p className="text-[10px] mt-0.5 text-slate-500">{emailStatus.message}</p>
                    </div>
                  </div>
                )}
              </form>
            ) : (
              <div className="p-4 bg-slate-50 dark:bg-neutral-800/50 rounded-xl text-center text-slate-400 font-medium">
                🔒 Vui lòng đăng nhập bằng tài khoản <strong>Thủ Quỹ (Admin)</strong> để có thể cấu hình gửi thử nghiệm email hoặc xem nhật ký thông báo SMTP.
              </div>
            )}
          </div>
        </div>

        {/* CARD 4: EMAIL NOTIFICATION LOGS LIST */}
        {isAdminOrMod && (
          <div className={`p-6 rounded-2xl border shadow-sm transition-colors duration-200 ${
            theme === 'DARK_RED_BLACK' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-slate-100'
          }`}>
            <div className="flex justify-between items-center mb-4">
              <span className={`font-black text-xs uppercase tracking-wider flex items-center gap-1 ${
                theme === 'DARK_RED_BLACK' ? 'text-neutral-200' : 'text-slate-700'
              }`}>
                <Terminal className="w-4 h-4 text-emerald-500" />
                Lịch Sử / Nhật Ký Gửi Thư SMTP ({emailLogs.length})
              </span>
              <button
                onClick={fetchEmailLogs}
                disabled={loadingLogs}
                className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-0.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingLogs ? 'animate-spin' : ''}`} />
                Làm mới nhật ký
              </button>
            </div>

            <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
              {emailLogs.length === 0 ? (
                <div className="p-8 text-center text-slate-400 bg-slate-50 dark:bg-neutral-950/30 border border-slate-100 dark:border-neutral-850 rounded-xl">
                  Chưa ghi nhận thông báo email nào được gửi.
                </div>
              ) : (
                emailLogs.map((log) => {
                  const isExpanded = expandedLogId === log.id;
                  const isRealSmtp = log.status === 'SENT_SUCCESS';
                  return (
                    <div
                      key={log.id}
                      className="p-3 border border-slate-100 dark:border-neutral-800 bg-slate-50/50 dark:bg-neutral-950/20 rounded-xl text-xs space-y-1.5"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <div className={`font-bold ${theme === 'DARK_RED_BLACK' ? 'text-neutral-200' : 'text-slate-800'}`}>
                            {log.subject}
                          </div>
                          <div className="text-[10px] text-slate-400 font-medium">
                            Gửi đến: <span className="font-semibold text-slate-600 dark:text-neutral-300">{log.to}</span> • {new Date(log.timestamp).toLocaleString('vi-VN')}
                          </div>
                        </div>
                        <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                          isRealSmtp
                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                            : 'bg-amber-50 text-amber-600 border border-amber-100'
                        }`}>
                          {isRealSmtp ? 'SMTP Thật' : 'Chạy Mô Phỏng'}
                        </span>
                      </div>

                      <div className="flex justify-between items-center pt-1 border-t border-dashed border-slate-150 dark:border-neutral-850">
                        <span className="text-[10px] text-slate-400">ID: {log.id}</span>
                        <button
                          onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                          className="text-[10px] text-indigo-600 font-bold hover:underline"
                        >
                          {isExpanded ? 'Thu gọn mẫu HTML' : 'Xem chi tiết mã HTML'}
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="mt-2 bg-slate-900 text-slate-200 p-3 rounded-lg font-mono text-[10px] overflow-x-auto whitespace-pre-wrap max-h-[150px] border border-slate-800">
                          {log.html}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
