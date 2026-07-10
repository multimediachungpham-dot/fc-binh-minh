import React, { useState } from 'react';
import { Fine, FundTransaction } from '../types';
import { Bell, Check, ShieldAlert, Sparkles, MessageSquareShare, X, CheckSquare, Coins } from 'lucide-react';
import QrCard from './QrCard';

interface FinesListProps {
  fines: Fine[];
  onPayFine: (fineId: string) => void;
  isAdmin: boolean;
  theme?: 'LIGHT' | 'DARK_RED_BLACK';
}

export default function FinesList({ fines, onPayFine, isAdmin, theme = 'LIGHT' }: FinesListProps) {
  const [selectedFine, setSelectedFine] = useState<Fine | null>(null);
  const [showReminderModal, setShowReminderModal] = useState<Fine | null>(null);
  const [copiedText, setCopiedText] = useState(false);

  const unpaidFines = fines.filter((f) => f.status === 'UNPAID');

  const getFineLabel = (type: Fine['type']) => {
    switch (type) {
      case 'LATE_CHANGE': return 'Thay đổi lịch sau 22h';
      case 'NO_ATTENDANCE': return 'Không điểm danh';
      case 'ABSENT_UNEXCUSED': return 'Chọn đá mà không đi';
      case 'LATE_ARRIVAL': return 'Ra muộn quá 5h40';
      case 'UNDER_MIN_MATCHES': return 'Thiếu trận (<2 trận/tuần)';
      case 'MATCH_LOSS': return 'Phạt thua trận';
      case 'LATE_FUND_PAYMENT': return 'Đóng quỹ trễ hạn';
      default: return 'Phạt vi phạm';
    }
  };

  const getFineBadgeColor = (type: Fine['type']) => {
    switch (type) {
      case 'ABSENT_UNEXCUSED': return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'UNDER_MIN_MATCHES': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'LATE_CHANGE': return 'bg-purple-50 text-purple-700 border-purple-200';
      default: return 'bg-orange-50 text-orange-700 border-orange-200';
    }
  };

  const handleCopyReminder = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const totalUnpaidAmount = unpaidFines.reduce((sum, f) => sum + f.amount, 0);

  return (
    <div id="fines-list-container" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* List of Unpaid Fines */}
      <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-500" />
              Danh Sách Đóng Phạt & Nhắc Nhở
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Theo dõi và nhắc nhở kịp thời các thành viên chưa hoàn thành đóng tiền phạt.
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400 font-medium block">Tổng phạt tồn đọng</span>
            <span className="text-lg font-black text-rose-600">
              {totalUnpaidAmount.toLocaleString('vi-VN')}đ
            </span>
          </div>
        </div>

        {unpaidFines.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
            <Sparkles className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
            <p className="font-semibold text-slate-700">Tuyệt vời! Không có khoản phạt tồn đọng</p>
            <p className="text-xs text-slate-400 mt-1">Đội bóng chúng ta đang chấp hành nội quy xuất sắc.</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
            {unpaidFines.map((fine) => (
              <div
                key={fine.id}
                onClick={() => setSelectedFine(fine)}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  selectedFine?.id === fine.id
                    ? 'border-blue-500 bg-blue-50/20 ring-2 ring-blue-100'
                    : 'border-slate-100 bg-slate-50/40 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center font-bold flex-shrink-0">
                    {fine.memberName.split(' ').pop()?.slice(0, 2)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-slate-800">{fine.memberName}</span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${getFineBadgeColor(fine.type)}`}>
                        {getFineLabel(fine.type)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{fine.notes || 'Không có ghi chú thêm.'}</p>
                    {fine.sessionTitle && (
                      <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                        Lịch: {fine.sessionTitle}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 border-t sm:border-t-0 pt-3 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <span className="text-xs text-slate-400 block">Tiền phạt</span>
                    <span className="text-sm font-bold text-slate-800">
                      {fine.amount.toLocaleString('vi-VN')}đ
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Send reminder */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowReminderModal(fine);
                      }}
                      className="p-2 hover:bg-rose-50 text-rose-600 rounded-lg transition-colors border border-rose-100"
                      title="Gửi tin nhắn nhắc đóng phạt"
                    >
                      <Bell className="w-4 h-4" />
                    </button>

                    {/* Quick pay for Admin */}
                    {isAdmin && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const confirmPay = window.confirm(`Xác nhận thành viên ${fine.memberName} đã nộp phạt ${fine.amount.toLocaleString('vi-VN')}đ cho Đức mẫu?`);
                          if (confirmPay) {
                            onPayFine(fine.id);
                          }
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3 py-2 rounded-lg flex items-center gap-1 shadow-sm transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Đã nộp
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QR Code and Quick Payment Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-slate-800 text-lg mb-2 flex items-center gap-2">
            <Coins className="w-4 h-4 text-emerald-500" />
            Cổng Chuyển Khoản Nộp Phạt
          </h3>
          <p className="text-xs text-slate-500 mb-6">
            Mọi tiền phạt, quỹ đội và tiền thua trận đều được chuyển khoản trực tiếp cho **Đức mẫu** (Thủ quỹ chính) để hạch toán minh bạch.
          </p>

          <QrCard
            memberName={selectedFine?.memberName}
            amount={selectedFine?.amount || 0}
            reason={selectedFine ? getFineLabel(selectedFine.type) : "QUY_DOI"}
          />
        </div>

        {selectedFine ? (
          <div className="mt-4 bg-slate-50 border border-slate-150 rounded-xl p-3 text-xs text-slate-500">
            <span className="font-semibold text-slate-700 block mb-1">Chi tiết đang chọn:</span>
            <div className="grid grid-cols-2 gap-1 font-mono">
              <span>Họ tên:</span>
              <span className="text-right font-semibold text-slate-800">{selectedFine.memberName}</span>
              <span>Lỗi:</span>
              <span className="text-right text-rose-600 font-semibold">{getFineLabel(selectedFine.type)}</span>
              <span>Số tiền:</span>
              <span className="text-right font-bold text-emerald-600">{selectedFine.amount.toLocaleString('vi-VN')}đ</span>
            </div>
          </div>
        ) : (
          <div className="mt-4 text-center text-xs text-slate-400 bg-slate-50 py-3 rounded-xl border border-dashed border-slate-200">
            Chọn một khoản phạt ở cột trái để tự động tạo mã QR chuyển khoản chính xác nội dung!
          </div>
        )}
      </div>

      {/* Zalo Reminder Template Modal */}
      {showReminderModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-blue-600 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-sm tracking-tight flex items-center gap-2">
                <MessageSquareShare className="w-4 h-4" />
                Mẫu Nhắc Nhở Vi Phạm (FC 33)
              </h3>
              <button
                onClick={() => setShowReminderModal(null)}
                className="hover:bg-blue-700 p-1 rounded-lg text-white/80 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <p className="text-xs text-slate-500 mb-4">
                Sao chép tin nhắn dưới đây để gửi nhắc nhở cho **{showReminderModal.memberName}** qua Zalo, Messenger hoặc SMS đội bóng:
              </p>

              {/* Message Content Card */}
              <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 font-sans text-xs text-slate-700 whitespace-pre-wrap leading-relaxed relative select-all">
                {`📣 [FC 33 - THÔNG BÁO NHẮC NỘP PHẠT] 📣

Chào ${showReminderModal.memberName}, Ban quản sự đội bóng FC 33 xin thông báo:
Bạn hiện đang có khoản phạt chưa hoàn thành đóng góp:
• Lý do vi phạm: ${getFineLabel(showReminderModal.type)} (${showReminderModal.notes || 'Nội quy đội bóng'})
• Số tiền phạt: ${showReminderModal.amount.toLocaleString('vi-VN')} VNĐ
• Ngày phát sinh: ${showReminderModal.date}

Vui lòng chuyển khoản nộp phạt cho Thủ quỹ Đức mẫu (STK: 19035687233018 - MB Bank) với cú pháp chuyển khoản:
👉 "FC33 ${showReminderModal.memberName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/[^a-zA-Z0-9 ]/g, "").toUpperCase()} NOP PHAT"

Rất mong ae tự giác nộp phạt đúng hạn trước ngày 15 để giữ quỹ đội hoạt động suôn sẻ. Xin cảm ơn ae! ⚽️🔥`}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setShowReminderModal(null)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 font-semibold text-xs transition-colors"
                >
                  Đóng
                </button>
                <button
                  onClick={() => {
                    const text = `📣 [FC 33 - THÔNG BÁO NHẮC NỘP PHẠT] 📣\n\nChào ${showReminderModal.memberName}, Ban quản sự đội bóng FC 33 xin thông báo:\nBạn hiện đang có khoản phạt chưa hoàn thành đóng góp:\n• Lý do vi phạm: ${getFineLabel(showReminderModal.type)} (${showReminderModal.notes || 'Nội quy đội bóng'})\n• Số tiền phạt: ${showReminderModal.amount.toLocaleString('vi-VN')} VNĐ\n• Ngày phát sinh: ${showReminderModal.date}\n\nVui lòng chuyển khoản nộp phạt cho Thủ quỹ Đức mẫu (STK: 19035687233018 - MB Bank) với cú pháp chuyển khoản:\n👉 "FC33 ${showReminderModal.memberName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/[^a-zA-Z0-9 ]/g, "").toUpperCase()} NOP PHAT"\n\nRất mong ae tự giác nộp phạt đúng hạn trước ngày 15 để giữ quỹ đội hoạt động suôn sẻ. Xin cảm ơn ae! ⚽️🔥`;
                    handleCopyReminder(text);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-xl flex items-center gap-1 shadow-md transition-colors"
                >
                  {copiedText ? (
                    <>
                      <Check className="w-4 h-4" />
                      Đã sao chép!
                    </>
                  ) : (
                    <>
                      <CheckSquare className="w-4 h-4" />
                      Sao Chép Tin Nhắn
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
