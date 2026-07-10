import express from "express";
import path from "path";
import fs from "fs";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcryptjs from "bcryptjs";
import nodemailer from "nodemailer";
import { createServer as createViteServer } from "vite";
import { MEMBERS, INITIAL_SESSIONS, INITIAL_FINES, INITIAL_TRANSACTIONS } from "./src/initialData.ts";
import { Member, Session, Fine, FundTransaction } from "./src/types.ts";

const app = express();
const PORT = 3000;
const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const EMAIL_LOG_FILE = path.join(DATA_DIR, "email-logs.json");

const JWT_SECRET = process.env.JWT_SECRET || "fc-binh-minh-super-secret-key-2026";

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Interfaces for our DB structure
interface User {
  id: string;
  username: string; // phone number or admin username
  passwordHash: string;
  role: "ADMIN" | "MODERATOR" | "MEMBER";
  memberId?: string; // Optional link to physical player Member profile
}

interface DatabaseSchema {
  members: Member[];
  sessions: Session[];
  fines: Fine[];
  transactions: FundTransaction[];
  users: User[];
}

// Read database from file, seed if empty
function readDB(): DatabaseSchema {
  if (!fs.existsSync(DB_FILE)) {
    // Generate default admin and phòn nhóm passwords
    const salt = bcryptjs.genSaltSync(10);
    const adminHash = bcryptjs.hashSync("binhminh2026", salt);
    
    const db: DatabaseSchema = {
      members: MEMBERS,
      sessions: INITIAL_SESSIONS,
      fines: INITIAL_FINES,
      transactions: INITIAL_TRANSACTIONS,
      users: [
        {
          id: "u_admin",
          username: "admin",
          passwordHash: adminHash,
          role: "ADMIN",
        }
      ]
    };
    writeDB(db);
    return db;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (error) {
    console.error("Failed to parse database, creating backup and re-initializing.", error);
    return {
      members: MEMBERS,
      sessions: INITIAL_SESSIONS,
      fines: INITIAL_FINES,
      transactions: INITIAL_TRANSACTIONS,
      users: []
    };
  }
}

// Write database atomically
function writeDB(data: DatabaseSchema) {
  const tempFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tempFile, DB_FILE);
}

// Read and append email logs
function logEmailSimulated(emailData: any) {
  let logs: any[] = [];
  if (fs.existsSync(EMAIL_LOG_FILE)) {
    try {
      logs = JSON.parse(fs.readFileSync(EMAIL_LOG_FILE, "utf-8"));
    } catch {
      logs = [];
    }
  }
  logs.unshift({
    id: `email_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    timestamp: new Date().toISOString(),
    ...emailData
  });
  // Cap logs at 100 entries
  if (logs.length > 100) {
    logs = logs.slice(0, 100);
  }
  fs.writeFileSync(EMAIL_LOG_FILE, JSON.stringify(logs, null, 2), "utf-8");
}

// SMTP Email Sender helper
async function sendEmailNotification(to: string, subject: string, html: string) {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || "587");
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || `"FC Bình Minh" <${user}>`;

  const emailPayload = { to, subject, html };

  if (!host || !user || !pass) {
    console.log(`[SMTP SIMULATOR] Sending email to ${to}: "${subject}"`);
    logEmailSimulated({ ...emailPayload, status: "SIMULATED_NO_SMTP_CONFIG" });
    return { success: true, simulated: true, message: "Email logged to database (SMTP credentials missing)." };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465, // true for 465, false for other ports
      auth: { user, pass },
    });

    const info = await transporter.sendMail({
      from,
      to,
      subject,
      html,
    });

    console.log(`[SMTP] Email successfully sent to ${to}, MessageId: ${info.messageId}`);
    logEmailSimulated({ ...emailPayload, status: "SENT_SUCCESS", messageId: info.messageId });
    return { success: true, simulated: false, messageId: info.messageId };
  } catch (error: any) {
    console.error(`[SMTP ERROR] Failed to send email to ${to}:`, error);
    logEmailSimulated({ ...emailPayload, status: "FAILED", error: error.message });
    return { success: false, error: error.message, simulated: true };
  }
}

// Middleware setup
app.use(cors());
app.use(express.json());

// Express Middleware for API auth verification
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.status(401).json({ message: "Yêu cầu đăng nhập." });

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ message: "Phiên đăng nhập hết hạn hoặc không hợp lệ." });
    req.user = user;
    next();
  });
}

// --- API ROUTES ---

// 1. Auth Endpoint: LOGIN
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Vui lòng nhập tài khoản và mật khẩu." });
  }

  const db = readDB();
  const user = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());

  if (!user) {
    // If username is not admin or pre-existing, check if it matches a player's phone number!
    const member = db.members.find(m => m.phone === username);
    if (member) {
      // Allow dynamic sign-in/auto-registration for members using phone as password initially
      if (password === member.phone) {
        const salt = bcryptjs.genSaltSync(10);
        const hash = bcryptjs.hashSync(password, salt);
        const newUser: User = {
          id: `u_${member.id}`,
          username: member.phone,
          passwordHash: hash,
          role: member.role === "Trưởng nhóm" ? "ADMIN" : member.role === "Phó nhóm" ? "MODERATOR" : "MEMBER",
          memberId: member.id,
        };
        db.users.push(newUser);
        writeDB(db);

        const token = jwt.sign(
          { id: newUser.id, username: newUser.username, role: newUser.role, memberId: newUser.memberId },
          JWT_SECRET,
          { expiresIn: "7d" }
        );
        return res.json({ token, user: { username: newUser.username, role: newUser.role, memberId: newUser.memberId } });
      } else {
        return res.status(401).json({ message: "Sai mật khẩu hoặc thông tin xác thực." });
      }
    }
    return res.status(401).json({ message: "Tài khoản không tồn tại." });
  }

  const validPassword = bcryptjs.compareSync(password, user.passwordHash);
  if (!validPassword) {
    return res.status(401).json({ message: "Mật khẩu không chính xác." });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role, memberId: user.memberId },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.json({
    token,
    user: {
      username: user.username,
      role: user.role,
      memberId: user.memberId
    }
  });
});

// Auth Endpoint: REGISTER / CHANGE PASSWORD FOR PLAYERS
app.post("/api/auth/register-player", (req, res) => {
  const { memberId, phone, password } = req.body;
  if (!memberId || !phone || !password) {
    return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin đăng ký." });
  }

  const db = readDB();
  const member = db.members.find(m => m.id === memberId && m.phone === phone);
  if (!member) {
    return res.status(404).json({ message: "Không tìm thấy cầu thủ khớp với số điện thoại này trong danh sách." });
  }

  // Check if user already registered
  const existingUser = db.users.find(u => u.username === phone || u.memberId === memberId);
  if (existingUser) {
    // Treat as password update
    const salt = bcryptjs.genSaltSync(10);
    existingUser.passwordHash = bcryptjs.hashSync(password, salt);
    writeDB(db);
    return res.json({ message: "Cập nhật mật khẩu cầu thủ thành công!" });
  }

  const salt = bcryptjs.genSaltSync(10);
  const passwordHash = bcryptjs.hashSync(password, salt);

  const newUser: User = {
    id: `u_${member.id}`,
    username: phone,
    passwordHash,
    role: member.role === "Trưởng nhóm" ? "ADMIN" : member.role === "Phó nhóm" ? "MODERATOR" : "MEMBER",
    memberId: member.id,
  };

  db.users.push(newUser);
  writeDB(db);

  res.json({ message: "Đăng ký tài khoản cầu thủ thành công! Giờ bạn có thể đăng nhập." });
});

// 2. MEMBERS ENDPOINTS
app.get("/api/members", (req, res) => {
  const db = readDB();
  res.json(db.members);
});

app.post("/api/members", authenticateToken, (req: any, res) => {
  if (req.user.role !== "ADMIN" && req.user.role !== "MODERATOR") {
    return res.status(403).json({ message: "Chỉ thủ quỹ hoặc ban cán sự mới có quyền thêm cầu thủ." });
  }
  const db = readDB();
  const newMember = {
    ...req.body,
    id: `m_${Date.now()}`,
    joinedDate: new Date().toISOString().split("T")[0]
  };
  db.members.push(newMember);
  writeDB(db);
  res.status(201).json(newMember);
});

app.put("/api/members/:id", authenticateToken, (req: any, res) => {
  if (req.user.role !== "ADMIN" && req.user.role !== "MODERATOR") {
    return res.status(403).json({ message: "Chỉ thủ quỹ hoặc ban cán sự mới được cập nhật cầu thủ." });
  }
  const db = readDB();
  const index = db.members.findIndex(m => m.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: "Không tìm thấy cầu thủ." });

  db.members[index] = { ...db.members[index], ...req.body };
  writeDB(db);
  res.json(db.members[index]);
});

app.delete("/api/members/:id", authenticateToken, (req: any, res) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Chỉ thủ quỹ mới có quyền xóa cầu thủ khỏi danh sách." });
  }
  const db = readDB();
  db.members = db.members.filter(m => m.id !== req.params.id);
  // Also clean up linked users
  db.users = db.users.filter(u => u.memberId !== req.params.id);
  writeDB(db);
  res.json({ message: "Đã xóa cầu thủ thành công." });
});

// 3. SESSIONS ENDPOINTS
app.get("/api/sessions", (req, res) => {
  const db = readDB();
  res.json(db.sessions);
});

app.post("/api/sessions", authenticateToken, (req: any, res) => {
  if (req.user.role !== "ADMIN" && req.user.role !== "MODERATOR") {
    return res.status(403).json({ message: "Không có quyền thêm lịch đấu." });
  }
  const db = readDB();
  const newSession = {
    ...req.body,
    id: `s_${Date.now()}`,
    attendance: req.body.attendance || {}
  };
  
  // Set default pending status for all current members if attendance is blank
  if (Object.keys(newSession.attendance).length === 0) {
    db.members.forEach((m) => {
      newSession.attendance[m.id] = { status: "PENDING" };
    });
  }

  db.sessions.unshift(newSession);
  writeDB(db);
  res.status(201).json(newSession);
});

app.post("/api/sessions/batch", authenticateToken, (req: any, res) => {
  if (req.user.role !== "ADMIN" && req.user.role !== "MODERATOR") {
    return res.status(403).json({ message: "Không có quyền lập lịch trình hàng loạt." });
  }
  const db = readDB();
  const newSessions: any[] = req.body.sessions || [];
  
  if (newSessions.length === 0) {
    return res.status(400).json({ message: "Không có dữ liệu buổi tập để khởi tạo." });
  }

  // Prepend and save
  db.sessions = [...newSessions, ...db.sessions];
  writeDB(db);
  res.json({ success: true, count: newSessions.length });
});

app.put("/api/sessions/:id", authenticateToken, (req: any, res) => {
  const db = readDB();
  const index = db.sessions.findIndex(s => s.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: "Không tìm thấy buổi tập/thi đấu." });

  // Members can check-in themselves, but only Admins/Moderators can change critical session fields
  const isSelfCheckInOnly = req.user.role === "MEMBER";

  if (isSelfCheckInOnly) {
    // Only allow updating their own attendance status
    const currentSession = db.sessions[index];
    const incomingAttendance = req.body.attendance || {};
    const myMemberId = req.user.memberId;

    if (!myMemberId) {
      return res.status(403).json({ message: "Tài khoản của bạn chưa được liên kết với hồ sơ cầu thủ." });
    }

    if (currentSession.isLocked) {
      return res.status(400).json({ message: "Điểm danh của trận đấu này đã bị khóa." });
    }

    const myNewRecord = incomingAttendance[myMemberId];
    if (myNewRecord) {
      currentSession.attendance[myMemberId] = {
        ...currentSession.attendance[myMemberId],
        ...myNewRecord,
        lastUpdated: new Date().toISOString()
      };
      db.sessions[index] = currentSession;
      writeDB(db);
      return res.json(currentSession);
    } else {
      return res.status(400).json({ message: "Bạn chỉ có quyền cập nhật trạng thái điểm danh của chính mình." });
    }
  }

  db.sessions[index] = { ...db.sessions[index], ...req.body };
  writeDB(db);
  res.json(db.sessions[index]);
});

app.delete("/api/sessions/:id", authenticateToken, (req: any, res) => {
  if (req.user.role !== "ADMIN" && req.user.role !== "MODERATOR") {
    return res.status(403).json({ message: "Không có quyền xóa lịch." });
  }
  const db = readDB();
  db.sessions = db.sessions.filter(s => s.id !== req.params.id);
  writeDB(db);
  res.json({ message: "Đã xóa lịch trình thành công." });
});

// 4. FINES ENDPOINTS
app.get("/api/fines", (req, res) => {
  const db = readDB();
  res.json(db.fines);
});

app.post("/api/fines", authenticateToken, (req: any, res) => {
  if (req.user.role !== "ADMIN" && req.user.role !== "MODERATOR") {
    return res.status(403).json({ message: "Chỉ ban cán sự mới được ghi nhận phạt." });
  }
  const db = readDB();
  const finesToAdd = Array.isArray(req.body) ? req.body : [req.body];
  const processed: any[] = [];

  finesToAdd.forEach((fine) => {
    const newFine = {
      ...fine,
      id: `f_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      status: "UNPAID",
      date: fine.date || new Date().toISOString().split("T")[0]
    };
    db.fines.unshift(newFine);
    processed.push(newFine);
  });

  writeDB(db);
  res.status(201).json(processed);
});

app.put("/api/fines/:id", authenticateToken, (req: any, res) => {
  // Paying fine is allowed if fine belongs to member (via payment API) or handled by admin
  const db = readDB();
  const index = db.fines.findIndex(f => f.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: "Không tìm thấy khoản phạt." });

  // Only allow admin or moderator to modify status or details directly
  if (req.user.role !== "ADMIN" && req.user.role !== "MODERATOR") {
    return res.status(403).json({ message: "Chỉ ban cán sự / thủ quỹ mới có quyền cập nhật trạng thái phạt trực tiếp." });
  }

  db.fines[index] = { ...db.fines[index], ...req.body };
  writeDB(db);
  res.json(db.fines[index]);
});

app.delete("/api/fines/:id", authenticateToken, (req: any, res) => {
  if (req.user.role !== "ADMIN" && req.user.role !== "MODERATOR") {
    return res.status(403).json({ message: "Không có quyền xóa khoản phạt." });
  }
  const db = readDB();
  db.fines = db.fines.filter(f => f.id !== req.params.id);
  writeDB(db);
  res.json({ message: "Xóa khoản phạt thành công." });
});

// 5. TRANSACTIONS ENDPOINTS
app.get("/api/transactions", (req, res) => {
  const db = readDB();
  res.json(db.transactions);
});

app.post("/api/transactions", authenticateToken, (req: any, res) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Chỉ thủ quỹ chính mới có quyền ghi nhận giao dịch quỹ." });
  }
  const db = readDB();
  const newTx = {
    ...req.body,
    id: `t_${Date.now()}`,
    date: req.body.date || new Date().toISOString().split("T")[0]
  };

  db.transactions.unshift(newTx);

  // If this transaction was a fine payment, automatically update the matching fine status in DB!
  if (newTx.type === "FINE_PAYMENT" && req.body.notes) {
    // Attempt to extract Fine ID or look for unpaid fines for this player
    const memberId = newTx.memberId;
    if (memberId) {
      const unpaidFines = db.fines.filter(f => f.memberId === memberId && f.status === "UNPAID");
      if (unpaidFines.length > 0) {
        // Simple logic: auto-pay the oldest unpaid fine that matches or accumulates to amount
        let remainingAmount = Math.abs(newTx.amount);
        unpaidFines.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        for (const fine of unpaidFines) {
          if (remainingAmount >= fine.amount) {
            fine.status = "PAID";
            remainingAmount -= fine.amount;
          }
        }
      }
    }
  }

  writeDB(db);
  res.status(201).json(newTx);
});

app.delete("/api/transactions/:id", authenticateToken, (req: any, res) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Chỉ thủ quỹ chính mới có quyền xóa giao dịch." });
  }
  const db = readDB();
  db.transactions = db.transactions.filter(t => t.id !== req.params.id);
  writeDB(db);
  res.json({ message: "Xóa giao dịch thành công." });
});

// 6. EMAIL AND SMTP NOTIFICATION ENDPOINTS
app.get("/api/email/logs", authenticateToken, (req: any, res) => {
  if (req.user.role !== "ADMIN" && req.user.role !== "MODERATOR") {
    return res.status(403).json({ message: "Chỉ ban cán sự mới có quyền xem nhật ký gửi email." });
  }
  let logs: any[] = [];
  if (fs.existsSync(EMAIL_LOG_FILE)) {
    try {
      logs = JSON.parse(fs.readFileSync(EMAIL_LOG_FILE, "utf-8"));
    } catch {
      logs = [];
    }
  }
  res.json(logs);
});

app.post("/api/email/send", authenticateToken, async (req: any, res) => {
  if (req.user.role !== "ADMIN" && req.user.role !== "MODERATOR") {
    return res.status(403).json({ message: "Chỉ ban cán sự mới được kích hoạt thông báo email." });
  }
  const { to, subject, html } = req.body;
  if (!to || !subject || !html) {
    return res.status(400).json({ message: "Vui lòng điền đầy đủ các trường (to, subject, html)." });
  }

  const result = await sendEmailNotification(to, subject, html);
  res.json(result);
});


// Vite middleware for assets delivery and single-page routing fallback
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[FC BÌNH MINH SERVER] Server running on http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
