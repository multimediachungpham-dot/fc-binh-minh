import React, { useState } from 'react';
import { Member, Fine, FundTransaction } from '../types';
import { FileSpreadsheet, Download, CheckCircle, Sparkles, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';

interface ExcelExporterProps {
  members: Member[];
  fines: Fine[];
  transactions: FundTransaction[];
  theme?: 'LIGHT' | 'DARK_RED_BLACK';
}

export default function ExcelExporter({ members, fines, transactions, theme = 'LIGHT' }: ExcelExporterProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const handleExportExcel = () => {
    setIsExporting(true);
    setExportSuccess(false);

    try {
      // 1. Prepare Members & Rankings Sheet
      const membersData = members.map((member, index) => {
        const monthlyPaid = transactions.some(
          t => t.type === 'FUND_MONTHLY' && t.memberId === member.id && t.date.startsWith('2026-07')
        );
        const unpaidFinesTotal = fines
          .filter(f => f.memberId === member.id && f.status === 'UNPAID')
          .reduce((sum, f) => sum + f.amount, 0);
        const paidFinesTotal = fines
          .filter(f => f.memberId === member.id && f.status === 'PAID')
          .reduce((sum, f) => sum + f.amount, 0);
        const paidQuỹTotal = transactions
          .filter(t => t.type === 'FUND_MONTHLY' && t.memberId === member.id)
          .reduce((sum, t) => sum + t.amount, 0);

        return {
          'STT': index + 1,
          'Họ Và Tên': member.name,
          'Chức Vụ': member.role,
          'Số Điện Thoại': member.phone,
          'Trường Hợp Đặc Biệt': member.isSpecial ? 'Được Đặc Cách' : 'Bình Thường',
          'Quỹ Tháng 7 (120k)': monthlyPaid ? 'Đã Đóng' : 'Chưa Đóng',
          'Nợ Phạt Tồn Đọng (đ)': unpaidFinesTotal,
          'Phạt Đã Nộp (đ)': paidFinesTotal,
          'Tổng Quỹ Đã Đóng (đ)': paidQuỹTotal,
          'Tổng Cộng Đóng Góp (đ)': paidQuỹTotal + paidFinesTotal
        };
      });

      // 2. Prepare Ledger History Sheet
      const ledgerData = transactions.map((tx, index) => ({
        'STT': index + 1,
        'Ngày Giao Dịch': tx.date,
        'Loại Giao Dịch': tx.type === 'FUND_MONTHLY' ? 'Quỹ tháng 120k' :
                           tx.type === 'FINE_PAYMENT' ? 'Nộp phạt vi phạm' :
                           tx.type === 'MATCH_LOSS' ? 'Thua trận' :
                           tx.type === 'SPENDING' ? 'Chi tiêu đội' : 'Thu nhập khác',
        'Thành Viên': tx.memberName || 'Quỹ chung',
        'Số Tiền Giao Dịch (đ)': tx.amount,
        'Ghi Chú Chi Tiết': tx.notes
      }));

      // 3. Prepare Fines & Violations Sheet
      const finesData = fines.map((f, index) => ({
        'STT': index + 1,
        'Ngày Phạt': f.date,
        'Cầu Thủ Vi Phạm': f.memberName,
        'Mức Phạt (đ)': f.amount,
        'Trạng Thái': f.status === 'PAID' ? 'Đã Nộp Phạt' : 'Chưa Thanh Toán',
        'Chi Tiết Lỗi': f.notes || 'Vi phạm quy định',
        'Hoạt Động Gắn Liền': f.sessionTitle || 'Quỹ chung'
      }));

      // Create Workbook
      const wb = XLSX.utils.book_new();

      // Create worksheets
      const wsMembers = XLSX.utils.json_to_sheet(membersData);
      const wsLedger = XLSX.utils.json_to_sheet(ledgerData);
      const wsFines = XLSX.utils.json_to_sheet(finesData);

      // Append worksheets to workbook
      XLSX.utils.book_append_sheet(wb, wsMembers, 'Bảng Xếp Hạng & Quỹ Đội');
      XLSX.utils.book_append_sheet(wb, wsLedger, 'Nhật Ký Sổ Quỹ');
      XLSX.utils.book_append_sheet(wb, wsFines, 'Lịch Sử Vi Phạm');

      // Generate file name with current date
      const dateStr = new Date().toISOString().split('T')[0];
      const fileName = `Bao_Cao_Tai_Chinh_FC33_${dateStr}.xlsx`;

      // Trigger download
      XLSX.writeFile(wb, fileName);

      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (error) {
      console.error('Failed to export Excel:', error);
      alert('Không thể xuất báo cáo Excel, vui lòng thử lại.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div id="excel-exporter-panel" className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 max-w-2xl mx-auto text-center">
      <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100">
        <FileSpreadsheet className="w-8 h-8" />
      </div>

      <h2 className="text-xl font-bold text-slate-800">Xuất Báo Cáo Định Kỳ Excel</h2>
      <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
        Tải xuống toàn bộ tệp dữ liệu hoạt động, danh sách đóng phạt, bảng xếp hạng tài chính và nhật ký sổ quỹ minh bạch dưới dạng định dạng bảng tính Excel (.xlsx).
      </p>

      {/* Info Card */}
      <div className="my-6 bg-slate-50 border border-slate-150 rounded-2xl p-4 text-xs text-slate-500 text-left space-y-2 max-w-lg mx-auto">
        <span className="font-bold text-slate-700 block">Báo cáo Excel xuất ra bao gồm 3 Sheet dữ liệu chi tiết:</span>
        <ul className="list-disc pl-4 space-y-1">
          <li><span className="font-semibold text-slate-700">Sheet 1: Bảng Xếp Hạng & Quỹ Đội</span> - Xếp hạng đóng góp tài chính, tình trạng quỹ tháng, số nợ phạt của 33 thành viên.</li>
          <li><span className="font-semibold text-slate-700">Sheet 2: Nhật Ký Sổ Quỹ</span> - Toàn bộ nhật ký thu chi thời gian thực, chi phí sân bãi, nước uống.</li>
          <li><span className="font-semibold text-slate-700">Sheet 3: Lịch Sử Vi Phạm</span> - Danh sách tất cả các khoản phạt do hệ thống tự động quét hoặc ban sự tạo tay.</li>
        </ul>
      </div>

      {/* Action Exporter Button */}
      <button
        onClick={handleExportExcel}
        disabled={isExporting}
        className={`px-6 py-3 rounded-xl font-bold text-sm text-white shadow-md flex items-center gap-2 mx-auto transition-all ${
          isExporting
            ? 'bg-slate-400 cursor-not-allowed'
            : 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-lg'
        }`}
      >
        <Download className="w-4 h-4" />
        {isExporting ? 'Đang trích xuất dữ liệu...' : 'Tải Báo Cáo Excel (.xlsx)'}
      </button>

      {exportSuccess && (
        <div className="mt-4 bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs max-w-md mx-auto flex items-center justify-center gap-2 animate-in fade-in duration-150">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>Xuất báo cáo Excel thành công! File đã tự động tải xuống thiết bị của bạn.</span>
        </div>
      )}
    </div>
  );
}
