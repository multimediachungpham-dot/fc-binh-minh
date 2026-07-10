import React from 'react';
import { QrCode, CreditCard, Copy, Check } from 'lucide-react';

interface QrCardProps {
  memberName?: string;
  amount?: number;
  reason?: string;
}

export default function QrCard({ memberName = '', amount = 0, reason = '' }: QrCardProps) {
  const [copied, setCopied] = React.useState<string | null>(null);

  const bankName = "MB Bank (Ngân hàng Quân Đội)";
  const accountNo = "19035687233018";
  const accountName = "NGUYEN DUC";
  
  // Format payment syntax dynamically
  const cleanName = memberName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .toUpperCase();
    
  const memoText = `FC33 ${cleanName || 'CK'} ${reason ? 'NOP PHAT' : 'NOP QUY'}`.slice(0, 50);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div id="qr-card-container" className="bg-gradient-to-br from-slate-900 to-slate-850 text-white rounded-3xl p-6 shadow-2xl border border-slate-700/50 max-w-sm mx-auto relative overflow-hidden">
      {/* Background radial highlight */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-xl text-white">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-sm tracking-tight text-white">Tài khoản Đức mẫu</h4>
            <span className="text-xs text-slate-400 font-mono">FC 33 Treasurer</span>
          </div>
        </div>
        <div className="bg-emerald-500/10 text-emerald-400 text-xs font-semibold px-2.5 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          VietQR Active
        </div>
      </div>

      {/* QR Code Container (Simulated with cool design) */}
      <div className="bg-white rounded-2xl p-4 flex flex-col items-center justify-center shadow-lg border border-slate-200 mb-6">
        <div className="relative p-2 bg-slate-50 rounded-xl border border-dashed border-slate-300 flex items-center justify-center w-48 h-48">
          <QrCode className="w-full h-full text-slate-800 stroke-[1.25]" />
          
          {/* Inner Logo */}
          <div className="absolute bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded border-2 border-white shadow">
            FC 33
          </div>
        </div>
        
        {/* Bank brand logo mockup */}
        <div className="mt-3 flex items-center gap-2">
          <span className="text-[11px] font-extrabold text-blue-800 tracking-wide">NAPAS</span>
          <span className="text-slate-300">|</span>
          <span className="text-[11px] font-bold text-red-600">VIET<span className="text-blue-800">QR</span></span>
        </div>
      </div>

      {/* Financial Details */}
      <div className="space-y-4">
        {/* Bank Name */}
        <div>
          <span className="text-[11px] uppercase tracking-wider text-slate-400 block font-semibold">Ngân hàng</span>
          <span className="text-sm font-medium text-slate-200 block mt-0.5">{bankName}</span>
        </div>

        {/* Account Number */}
        <div className="flex justify-between items-center">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-400 block font-semibold">Số tài khoản</span>
            <span className="text-base font-mono font-semibold text-white tracking-wider block mt-0.5">{accountNo}</span>
          </div>
          <button
            onClick={() => copyToClipboard(accountNo, 'stk')}
            className="p-2 hover:bg-slate-850 rounded-lg text-slate-400 hover:text-white transition-colors"
            title="Sao chép số tài khoản"
          >
            {copied === 'stk' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        {/* Account Name */}
        <div>
          <span className="text-[11px] uppercase tracking-wider text-slate-400 block font-semibold">Chủ tài khoản</span>
          <span className="text-sm font-semibold text-white uppercase block mt-0.5">{accountName}</span>
        </div>

        {/* Dynamic Amount (If passed) */}
        {amount > 0 && (
          <div className="pt-3 border-t border-slate-800 flex justify-between items-center">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-slate-400 block font-semibold">Số tiền cần đóng</span>
              <span className="text-lg font-bold text-emerald-400 block mt-0.5">
                {amount.toLocaleString('vi-VN')}đ
              </span>
            </div>
          </div>
        )}

        {/* Transaction Memo */}
        <div className="pt-3 border-t border-slate-850 flex justify-between items-center">
          <div className="w-full">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 block font-semibold">Nội dung chuyển khoản</span>
            <div className="flex items-center justify-between bg-slate-850/80 px-3 py-2 rounded-lg border border-slate-800 mt-1">
              <span className="text-xs font-mono text-emerald-400 tracking-wider font-semibold truncate mr-2">
                {memoText}
              </span>
              <button
                onClick={() => copyToClipboard(memoText, 'nd')}
                className="hover:bg-slate-800 p-1 rounded text-slate-400 hover:text-white transition-colors flex-shrink-0"
                title="Sao chép nội dung"
              >
                {copied === 'nd' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
