import React, { useState } from 'react';
import { Member, Fine, FundTransaction } from '../types';
import { Database, Search, PlusCircle, ArrowUpRight, ArrowDownRight, Trash2, Calendar, User, ShieldCheck, PieChart, Info } from 'lucide-react';

interface DatabasePanelProps {
  members: Member[];
  fines: Fine[];
  transactions: FundTransaction[];
  onAddTransaction: (transaction: Omit<FundTransaction, 'id'>) => void;
  onDeleteTransaction: (id: string) => void;
  onAddManualFine: (fine: Omit<Fine, 'id'>) => void;
  onDeleteFine: (id: string) => void;
  onAddMember?: (member: Omit<Member, 'id' | 'joinedDate'>) => void;
  isAdmin: boolean;
  theme?: 'LIGHT' | 'DARK_RED_BLACK';
}

export default function DatabasePanel({
  members,
  fines,
  transactions,
  onAddTransaction,
  onDeleteTransaction,
  onAddManualFine,
  onDeleteFine,
  onAddMember,
  isAdmin,
  theme = 'LIGHT',
}: DatabasePanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'LEDGER' | 'FINES_DB' | 'MEMBER_PROFILES'>('LEDGER');
  
  // Selected member profile state
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);

  // Add Member Form
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<'Thành viên' | 'Phó nhóm' | 'Thủ quỹ'>('Thành viên');
  const [newMemberPhone, setNewMemberPhone] = useState('');
  const [newMemberIsSpecial, setNewMemberIsSpecial] = useState(false);

  // Manual Transaction Form
  const [showTxForm, setShowTxForm] = useState(false);
  const [txType, setTxType] = useState<FundTransaction['type']>('SPENDING');
  const [txMemberId, setTxMemberId] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txNotes, setTxNotes] = useState('');
  const [txDate, setTxDate] = useState(new Date().toISOString().split('T')[0]);

  // Manual Fine Form
  const [showFineForm, setShowFineForm] = useState(false);
  const [fineMemberId, setFineMemberId] = useState('');
  const [fineType, setFineType] = useState<Fine['type']>('CUSTOM');
  const [fineAmount, setFineAmount] = useState('20000');
  const [fineNotes, setFineNotes] = useState('');
  const [fineDate, setFineDate] = useState(new Date().toISOString().split('T')[0]);

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txAmount || !txDate || !txNotes) return;

    const amountNum = Number(txAmount);
    // Spending should be negative
    const finalAmount = txType === 'SPENDING' ? -Math.abs(amountNum) : Math.abs(amountNum);
    const selectedMember = members.find((m) => m.id === txMemberId);

    onAddTransaction({
      type: txType,
      memberId: txMemberId || undefined,
      memberName: selectedMember?.name || undefined,
      amount: finalAmount,
      date: txDate,
      notes: txNotes,
    });

    setTxAmount('');
    setTxNotes('');
    setShowTxForm(false);
    alert('Đã ghi nhận giao dịch vào sổ quỹ của đội!');
  };

  const handleCreateFine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fineMemberId || !fineAmount || !fineNotes || !fineDate) return;

    const selectedMember = members.find((m) => m.id === fineMemberId);
    if (!selectedMember) return;

    onAddManualFine({
      memberId: fineMemberId,
      memberName: selectedMember.name,
      type: fineType,
      amount: Number(fineAmount),
      date: fineDate,
      status: 'UNPAID',
      notes: fineNotes,
    });

    setFineAmount('20000');
    setFineNotes('');
    setShowFineForm(false);
    alert('Đã ghi nhận khoản phạt thủ công!');
  };

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName || !newMemberPhone) return;

    if (onAddMember) {
      onAddMember({
        name: newMemberName,
        role: newMemberRole,
        phone: newMemberPhone,
        isSpecial: newMemberIsSpecial,
      });
    }

    setNewMemberName('');
    setNewMemberRole('Thành viên');
    setNewMemberPhone('');
    setNewMemberIsSpecial(false);
    setShowMemberForm(false);
    alert(`Đã thêm cầu thủ mới ${newMemberName} vào đội bóng!`);
  };

  const selectedMemberProfile = members.find((m) => m.id === selectedProfileId);

  // Calculate profile metrics
  const getMemberProfileStats = (memberId: string) => {
    const memberFines = fines.filter((f) => f.memberId === memberId);
    const unpaidFines = memberFines.filter((f) => f.status === 'UNPAID');
    const paidFines = memberFines.filter((f) => f.status === 'PAID');
    const memberTxs = transactions.filter((t) => t.memberId === memberId);

    const totalFinesPaid = paidFines.reduce((sum, f) => sum + f.amount, 0);
    const totalFinesUnpaid = unpaidFines.reduce((sum, f) => sum + f.amount, 0);
    const totalFundsPaid = memberTxs.filter(t => t.type === 'FUND_MONTHLY').reduce((sum, t) => sum + t.amount, 0);

    return {
      totalFinesPaid,
      totalFinesUnpaid,
      totalFundsPaid,
      totalFinesCount: memberFines.length,
      unpaidFinesCount: unpaidFines.length,
      finesHistory: memberFines,
      txHistory: memberTxs,
    };
  };

  // Filter Ledger (Transactions)
  const filteredTransactions = transactions.filter((tx) => {
    const term = searchTerm.toLowerCase();
    return (
      tx.notes.toLowerCase().includes(term) ||
      (tx.memberName && tx.memberName.toLowerCase().includes(term)) ||
      tx.type.toLowerCase().includes(term)
    );
  });

  // Filter Fines
  const filteredFines = fines.filter((f) => {
    const term = searchTerm.toLowerCase();
    return (
      f.memberName.toLowerCase().includes(term) ||
      (f.notes && f.notes.toLowerCase().includes(term)) ||
      (f.sessionTitle && f.sessionTitle.toLowerCase().includes(term))
    );
  });

  return (
    <div id="database-section-container" className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
      
      {/* Database Dashboard Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-500" />
            Cơ Sở Dữ Liệu & Nhật Ký Giao Dịch
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Tra cứu lịch sử vi phạm, đóng góp quỹ đội và chi tiêu của từng cá nhân theo thời gian thực.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold self-start md:self-auto">
          <button
            onClick={() => { setActiveTab('LEDGER'); setSearchTerm(''); }}
            className={`px-3 py-2 rounded-lg transition-all ${activeTab === 'LEDGER' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Sổ Quỹ Đội
          </button>
          <button
            onClick={() => { setActiveTab('FINES_DB'); setSearchTerm(''); }}
            className={`px-3 py-2 rounded-lg transition-all ${activeTab === 'FINES_DB' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Lịch Sử Vi Phạm
          </button>
          <button
            onClick={() => { setActiveTab('MEMBER_PROFILES'); setSearchTerm(''); }}
            className={`px-3 py-2 rounded-lg transition-all ${activeTab === 'MEMBER_PROFILES' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Hồ Sơ Cá Nhân
          </button>
        </div>
      </div>

      {/* Filter inputs and Admin Add buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={
              activeTab === 'LEDGER' ? "Tìm theo ghi chú, tên thành viên..." :
              activeTab === 'FINES_DB' ? "Tìm theo lỗi phạt, tên thành viên..." :
              "Tìm kiếm thành viên..."
            }
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 border border-slate-200 bg-white rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full"
          />
        </div>

        {/* Admin manual buttons */}
        {isAdmin && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowTxForm(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3 py-2 rounded-lg flex items-center gap-1 shadow-sm transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Ghi giao dịch quỹ
            </button>
            <button
              onClick={() => setShowFineForm(true)}
              className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs px-3 py-2 rounded-lg flex items-center gap-1 shadow-sm transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Tạo phạt thủ công
            </button>
          </div>
        )}
      </div>

      {/* Database Render Content */}

      {/* TAB 1: LEDGER */}
      {activeTab === 'LEDGER' && (
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 uppercase tracking-wider text-slate-500 font-semibold">
                <th className="px-6 py-3">Ngày</th>
                <th className="px-6 py-3">Loại</th>
                <th className="px-6 py-3">Thành viên</th>
                <th className="px-6 py-3">Nội dung / Ghi chú</th>
                <th className="px-6 py-3 text-right">Số tiền</th>
                {isAdmin && <th className="px-6 py-3 text-center w-16">Hành động</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              {filteredTransactions.map((tx) => {
                const isIncome = tx.amount > 0;
                return (
                  <tr key={tx.id} className="hover:bg-slate-50/40">
                    <td className="px-6 py-4 font-mono">{tx.date}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-full ${
                        tx.type === 'FUND_MONTHLY' ? 'bg-blue-50 text-blue-700' :
                        tx.type === 'FINE_PAYMENT' ? 'bg-amber-50 text-amber-700' :
                        tx.type === 'MATCH_LOSS' ? 'bg-orange-50 text-orange-700' :
                        tx.type === 'SPENDING' ? 'bg-rose-50 text-rose-700' :
                        'bg-slate-50 text-slate-700'
                      }`}>
                        {isIncome ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                        {tx.type === 'FUND_MONTHLY' ? 'Quỹ tháng 120k' :
                         tx.type === 'FINE_PAYMENT' ? 'Nộp phạt vi phạm' :
                         tx.type === 'MATCH_LOSS' ? 'Thua trận' :
                         tx.type === 'SPENDING' ? 'Chi tiêu đội' : 'Khác'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-700">
                      {tx.memberName || <span className="text-slate-400 font-normal">Quỹ chung</span>}
                    </td>
                    <td className="px-6 py-4 max-w-xs truncate" title={tx.notes}>{tx.notes}</td>
                    <td className={`px-6 py-4 text-right font-bold ${isIncome ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {isIncome ? '+' : ''}{tx.amount.toLocaleString('vi-VN')}đ
                    </td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => {
                            if (window.confirm(`Bạn có chắc muốn xóa giao dịch "${tx.notes}"?`)) {
                              onDeleteTransaction(tx.id);
                            }
                          }}
                          className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                          title="Xóa giao dịch này"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: FINES DB */}
      {activeTab === 'FINES_DB' && (
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 uppercase tracking-wider text-slate-500 font-semibold">
                <th className="px-6 py-3">Ngày phạt</th>
                <th className="px-6 py-3">Cầu thủ</th>
                <th className="px-6 py-3">Lỗi phạt</th>
                <th className="px-6 py-3 text-right">Số tiền</th>
                <th className="px-6 py-3 text-center">Trạng thái</th>
                {isAdmin && <th className="px-6 py-3 text-center w-16">Xóa</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              {filteredFines.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50/40">
                  <td className="px-6 py-4 font-mono">{f.date}</td>
                  <td className="px-6 py-4 font-bold text-slate-700">{f.memberName}</td>
                  <td className="px-6 py-4">
                    <span className="font-semibold block">{f.notes || 'Lỗi quy định'}</span>
                    {f.sessionTitle && <span className="text-[10px] text-slate-400 font-mono block">Lịch: {f.sessionTitle}</span>}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-rose-600">
                    {f.amount.toLocaleString('vi-VN')}đ
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      f.status === 'PAID'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}>
                      {f.status === 'PAID' ? 'Đã đóng' : 'Chưa nộp'}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => {
                          if (window.confirm(`Bạn có chắc muốn xóa vĩnh viễn khoản phạt của ${f.memberName}?`)) {
                            onDeleteFine(f.id);
                          }
                        }}
                        className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                        title="Xóa phạt này"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: MEMBER PROFILES */}
      {activeTab === 'MEMBER_PROFILES' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Member Selection Column */}
          <div className="md:col-span-1 border border-slate-100 rounded-xl p-4 max-h-[500px] overflow-y-auto space-y-1 bg-slate-50/30">
            <div className="flex justify-between items-center px-2 mb-2">
              <span className="text-[10px] uppercase font-bold text-slate-400">Thành viên ({members.length})</span>
              {isAdmin && (
                <button
                  onClick={() => setShowMemberForm(true)}
                  className="text-[10px] text-indigo-600 font-bold hover:underline flex items-center gap-0.5"
                  title="Thêm cầu thủ mới vào đội bóng"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  Thêm người mới
                </button>
              )}
            </div>
            {members
              .filter(m => m.name.toLowerCase().includes(searchTerm.toLowerCase()))
              .map((member) => {
                const stats = getMemberProfileStats(member.id);
                const isSelected = selectedProfileId === member.id;
                return (
                  <button
                    key={member.id}
                    onClick={() => setSelectedProfileId(member.id)}
                    className={`w-full text-left p-2.5 rounded-lg text-xs flex items-center justify-between gap-3 transition-all ${
                      isSelected
                        ? 'bg-indigo-600 text-white font-semibold shadow'
                        : 'hover:bg-slate-100/70 text-slate-700'
                    }`}
                  >
                    <div className="truncate">
                      <span className="block font-bold truncate">{member.name}</span>
                      <span className={`text-[9px] ${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}>
                        {member.role}
                      </span>
                    </div>
                    {stats.unpaidFinesCount > 0 && (
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${isSelected ? 'bg-rose-500 text-white' : 'bg-rose-50 text-rose-600'}`}>
                        {stats.unpaidFinesCount} phạt
                      </span>
                    )}
                  </button>
                );
              })}
          </div>

          {/* Member Profile Details Column */}
          <div className="md:col-span-2 bg-slate-50/50 rounded-xl border border-slate-150 p-6 flex flex-col justify-between min-h-[400px]">
            {selectedMemberProfile ? (
              (() => {
                const profileStats = getMemberProfileStats(selectedMemberProfile.id);
                return (
                  <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                      <div>
                        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-1.5">
                          {selectedMemberProfile.name}
                          {selectedMemberProfile.isSpecial && (
                            <span className="text-[10px] bg-indigo-50 text-indigo-600 font-bold px-2 py-0.5 rounded border border-indigo-200">
                              Trường hợp đặc biệt
                            </span>
                          )}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">
                          Chức vụ: <span className="font-bold text-slate-600">{selectedMemberProfile.role}</span> • SĐT: <span className="font-mono text-slate-600">{selectedMemberProfile.phone}</span>
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-semibold text-slate-400 block uppercase">Tổng tiền đã đóng</span>
                        <span className="text-base font-black text-emerald-600">
                          {(profileStats.totalFundsPaid + profileStats.totalFinesPaid).toLocaleString('vi-VN')}đ
                        </span>
                      </div>
                    </div>

                    {/* Quick Profile Cards */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-white p-3 rounded-xl border border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 block">Đã Nộp Quỹ Tháng</span>
                        <span className="text-sm font-black text-blue-600 mt-1 block">
                          {profileStats.totalFundsPaid.toLocaleString('vi-VN')}đ
                        </span>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 block">Tiền Phạt Đã Nộp</span>
                        <span className="text-sm font-black text-emerald-600 mt-1 block">
                          {profileStats.totalFinesPaid.toLocaleString('vi-VN')}đ
                        </span>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-slate-150">
                        <span className="text-[10px] font-bold text-slate-400 block">Phạt Chưa Nộp</span>
                        <span className="text-sm font-black text-rose-600 mt-1 block">
                          {profileStats.totalFinesUnpaid.toLocaleString('vi-VN')}đ
                        </span>
                      </div>
                    </div>

                    {/* Details Lists */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Violation History list */}
                      <div className="bg-white rounded-xl border border-slate-100 p-4">
                        <span className="text-xs font-bold text-slate-800 block mb-3 border-b border-slate-50 pb-1 flex items-center gap-1.5">
                          <Info className="w-4 h-4 text-rose-500" />
                          Lịch Sử Vi Phạm ({profileStats.totalFinesCount})
                        </span>
                        {profileStats.finesHistory.length === 0 ? (
                          <div className="text-slate-400 text-[11px] italic py-4 text-center">
                            Gương mẫu, không có vi phạm nào!
                          </div>
                        ) : (
                          <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                            {profileStats.finesHistory.map((fine) => (
                              <div key={fine.id} className="flex justify-between items-start gap-2 border-b border-slate-50 pb-2 last:border-b-0 text-[11px]">
                                <div>
                                  <span className="font-semibold text-slate-700 block">{fine.notes}</span>
                                  <span className="text-slate-400 text-[10px] font-mono">{fine.date}</span>
                                </div>
                                <span className={`font-bold font-mono ${fine.status === 'PAID' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                  {fine.status === 'PAID' ? '✓' : '✗'} {fine.amount.toLocaleString('vi-VN')}đ
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Payment History list */}
                      <div className="bg-white rounded-xl border border-slate-100 p-4">
                        <span className="text-xs font-bold text-slate-800 block mb-3 border-b border-slate-50 pb-1 flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-emerald-500" />
                          Đóng Góp Tài Chính ({profileStats.txHistory.length})
                        </span>
                        {profileStats.txHistory.length === 0 ? (
                          <div className="text-slate-400 text-[11px] italic py-4 text-center">
                            Chưa có giao dịch cá nhân.
                          </div>
                        ) : (
                          <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                            {profileStats.txHistory.map((tx) => (
                              <div key={tx.id} className="flex justify-between items-start gap-2 border-b border-slate-50 pb-2 last:border-b-0 text-[11px]">
                                <div>
                                  <span className="font-semibold text-slate-700 block">{tx.notes}</span>
                                  <span className="text-slate-400 text-[10px] font-mono">{tx.date}</span>
                                </div>
                                <span className="font-bold text-emerald-600 font-mono">
                                  +{tx.amount.toLocaleString('vi-VN')}đ
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="text-center py-20 my-auto text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl bg-white">
                <User className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                Chọn một thành viên bên trái để tra cứu chi tiết hồ sơ tài chính, tỷ lệ chuyên cần & lịch sử nộp phạt!
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: MANUAL TRANSACTION FORM */}
      {showTxForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-emerald-600 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-sm tracking-tight flex items-center gap-1.5">
                <PlusCircle className="w-4 h-4" />
                Ghi Nhận Giao Dịch Sổ Quỹ Mới
              </h3>
              <button
                onClick={() => setShowTxForm(false)}
                className="text-white/80 hover:text-white font-bold text-sm hover:bg-emerald-700 p-1.5 rounded-lg"
              >
                Hủy
              </button>
            </div>

            <form onSubmit={handleCreateTransaction} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Loại giao dịch</label>
                <select
                  value={txType}
                  onChange={(e) => setTxType(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="SPENDING">Chi tiêu đội (Sân, nước, bóng...) [Số tiền âm]</option>
                  <option value="FUND_MONTHLY">Thu quỹ tháng của thành viên</option>
                  <option value="FINE_PAYMENT">Thu tiền đóng phạt vi phạm</option>
                  <option value="OTHER_INCOME">Thu nhập khác bổ sung</option>
                </select>
              </div>

              {(txType === 'FUND_MONTHLY' || txType === 'FINE_PAYMENT') && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Chọn thành viên nộp</label>
                  <select
                    required
                    value={txMemberId}
                    onChange={(e) => setTxMemberId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">-- Chọn cầu thủ --</option>
                    {members.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Số tiền (VNĐ)</label>
                  <input
                    type="number"
                    required
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    placeholder="Ví dụ: 120000"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Ngày lập quỹ</label>
                  <input
                    type="date"
                    required
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Nội dung ghi chú</label>
                <input
                  type="text"
                  required
                  value={txNotes}
                  onChange={(e) => setTxNotes(e.target.value)}
                  placeholder="Ví dụ: Thu quỹ tháng 7, Chi mua bóng..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowTxForm(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl shadow-md"
                >
                  Ghi Nhật Ký
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: MANUAL FINE FORM */}
      {showFineForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-rose-600 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-sm tracking-tight flex items-center gap-1.5">
                <PlusCircle className="w-4 h-4" />
                Tạo Khoản Phạt Vi Phạm Mới
              </h3>
              <button
                onClick={() => setShowFineForm(false)}
                className="text-white/80 hover:text-white font-bold text-sm hover:bg-rose-700 p-1.5 rounded-lg"
              >
                Hủy
              </button>
            </div>

            <form onSubmit={handleCreateFine} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Chọn thành viên vi phạm</label>
                <select
                  required
                  value={fineMemberId}
                  onChange={(e) => setFineMemberId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="">-- Chọn cầu thủ --</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Hành vi vi phạm</label>
                <select
                  value={fineType}
                  onChange={(e) => {
                    const type = e.target.value as Fine['type'];
                    setFineType(type);
                    if (type === 'LATE_CHANGE') setFineAmount('20000');
                    if (type === 'NO_ATTENDANCE') setFineAmount('20000');
                    if (type === 'ABSENT_UNEXCUSED') setFineAmount('30000');
                    if (type === 'LATE_ARRIVAL') setFineAmount('20000');
                    if (type === 'UNDER_MIN_MATCHES') setFineAmount('20000');
                    if (type === 'LATE_FUND_PAYMENT') setFineAmount('20000');
                  }}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="CUSTOM">Khác (Tự chọn số tiền)</option>
                  <option value="LATE_CHANGE">Thay đổi lịch sau 22h [Phạt 20k]</option>
                  <option value="NO_ATTENDANCE">Không điểm danh [Phạt 20k]</option>
                  <option value="ABSENT_UNEXCUSED">Chọn đá mà không ra [Phạt 30k]</option>
                  <option value="LATE_ARRIVAL">Ra sân muộn quá 5h40 [Phạt 20k]</option>
                  <option value="UNDER_MIN_MATCHES">Thiếu trận (&lt;2 trận/tuần) [Phạt 20k]</option>
                  <option value="LATE_FUND_PAYMENT">Đóng quỹ trễ sau ngày 15 [Phạt 20k]</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Số tiền phạt (VNĐ)</label>
                  <input
                    type="number"
                    required
                    value={fineAmount}
                    onChange={(e) => setFineAmount(e.target.value)}
                    placeholder="Ví dụ: 20000"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Ngày vi phạm</label>
                  <input
                    type="date"
                    required
                    value={fineDate}
                    onChange={(e) => setFineDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Ghi chú chi tiết lỗi</label>
                <input
                  type="text"
                  required
                  value={fineNotes}
                  onChange={(e) => setFineNotes(e.target.value)}
                  placeholder="Ví dụ: Thay đổi ý định lúc 22h30, trễ 10 phút,..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowFineForm(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-4 py-2 rounded-xl shadow-md"
                >
                  Ghi Phạt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD NEW MEMBER FORM */}
      {showMemberForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-indigo-600 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-sm tracking-tight flex items-center gap-1.5">
                <User className="w-4 h-4" />
                Thêm Thành Viên Mới
              </h3>
              <button
                type="button"
                onClick={() => setShowMemberForm(false)}
                className="text-white/80 hover:text-white font-bold text-xs hover:bg-indigo-700 p-1.5 rounded-lg"
              >
                Hủy
              </button>
            </div>

            <form onSubmit={handleCreateMember} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Họ và Tên cầu thủ *</label>
                <input
                  type="text"
                  required
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn A"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Số điện thoại *</label>
                <input
                  type="text"
                  required
                  value={newMemberPhone}
                  onChange={(e) => setNewMemberPhone(e.target.value)}
                  placeholder="Ví dụ: 0987654321"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Vai trò trong đội bóng</label>
                <select
                  value={newMemberRole}
                  onChange={(e) => setNewMemberRole(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Thành viên">Cầu thủ (Thành viên)</option>
                  <option value="Phó nhóm">Phó nhóm (Ban cán sự)</option>
                  <option value="Thủ quỹ">Thủ quỹ (Thủ quỹ chính)</option>
                </select>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-center justify-between">
                <div>
                  <label className="block text-xs font-bold text-slate-700">Thành viên Đặc cách?</label>
                  <span className="text-[10px] text-slate-400 block font-medium">
                    Không tính phạt điểm danh & trận tối thiểu
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={newMemberIsSpecial}
                  onChange={(e) => setNewMemberIsSpecial(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowMemberForm(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 font-semibold"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl shadow-md"
                >
                  Thêm Cầu Thủ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
