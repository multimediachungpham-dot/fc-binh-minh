import React, { useState } from 'react';
import { Member, Fine, FundTransaction } from '../types';
import { Award, Search, CheckCircle, AlertTriangle, ToggleLeft, ToggleRight, ShieldAlert, Coins } from 'lucide-react';

interface LeaderboardProps {
  members: Member[];
  fines: Fine[];
  transactions: FundTransaction[];
  onAddTransaction: (transaction: Omit<FundTransaction, 'id'>) => void;
  isAdmin: boolean;
  theme?: 'LIGHT' | 'DARK_RED_BLACK';
}

export default function Leaderboard({ members, fines, transactions, onAddTransaction, isAdmin, theme = 'LIGHT' }: LeaderboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMonth, setFilterMonth] = useState('2026-07');

  // Compute stats for each member
  const memberStats = members.map((member) => {
    // 1. Paid monthly funds in the selected month
    const monthlyFundPaid = transactions.some(
      (t) =>
        t.type === 'FUND_MONTHLY' &&
        t.memberId === member.id &&
        t.date.startsWith(filterMonth)
    );

    // 2. Paid fines total
    const paidFines = fines
      .filter((f) => f.memberId === member.id && f.status === 'PAID')
      .reduce((sum, f) => sum + f.amount, 0);

    // 3. Unpaid fines count and total
    const unpaidFinesList = fines.filter((f) => f.memberId === member.id && f.status === 'UNPAID');
    const unpaidFinesCount = unpaidFinesList.length;
    const unpaidFinesAmount = unpaidFinesList.reduce((sum, f) => sum + f.amount, 0);

    // 4. Total overall paid contributions = paid monthly funds + paid fines
    const paidMonthlyFundsTotal = transactions
      .filter((t) => t.type === 'FUND_MONTHLY' && t.memberId === member.id)
      .reduce((sum, t) => sum + t.amount, 0);

    const totalContribution = paidMonthlyFundsTotal + paidFines;

    return {
      member,
      monthlyFundPaid,
      paidFines,
      unpaidFinesCount,
      unpaidFinesAmount,
      totalContribution,
    };
  });

  // Sort by total contribution descending
  const sortedStats = [...memberStats].sort((a, b) => b.totalContribution - a.totalContribution);

  // Filter based on search term
  const filteredStats = sortedStats.filter((stat) =>
    stat.member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    stat.member.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleToggleMonthlyFund = (member: Member, currentlyPaid: boolean) => {
    if (!isAdmin) return;

    if (currentlyPaid) {
      // Since we are in local state, in real life we would delete the transaction,
      // but let's notify the user that we are recording it, or add a negative spending to cancel,
      // or we can allow adding/toggling. Let's make it simpler: toggle pays 120k for this month.
      alert(`Đã nhận quỹ tháng 7 của ${member.name}. Không thể hủy thủ công tại đây, vui lòng điều chỉnh trong Tab Lịch Sử nếu muốn xóa giao dịch.`);
    } else {
      const confirmPay = window.confirm(`Xác nhận thành viên ${member.name} đã đóng Quỹ tháng ${filterMonth.split('-')[1]}/${filterMonth.split('-')[0]} (120,000đ)?`);
      if (confirmPay) {
        onAddTransaction({
          type: 'FUND_MONTHLY',
          memberId: member.id,
          memberName: member.name,
          amount: 120000,
          date: new Date().toISOString().split('T')[0],
          notes: `Đóng quỹ tháng ${filterMonth.split('-')[1]}/${filterMonth.split('-')[0]}`
        });
      }
    }
  };

  return (
    <div id="leaderboard-section" className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Coins className="w-5 h-5 text-amber-500" />
            Bảng Xếp Hạng Đóng Góp Tài Chính
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Danh sách công khai đóng góp quỹ và các khoản phạt của mọi thành viên.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm kiếm thành viên..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-60"
            />
          </div>

          <select
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="2026-07">Tháng 07/2026</option>
            <option value="2026-08">Tháng 08/2026</option>
          </select>
        </div>
      </div>

      {/* Podium Top 3 */}
      {searchTerm === '' && filteredStats.length >= 3 && (
        <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto mb-8 pt-4">
          {/* 2nd Place */}
          <div className="flex flex-col items-center justify-end text-center">
            <div className="relative mb-2">
              <div className="w-14 h-14 rounded-full bg-slate-100 border-2 border-slate-300 flex items-center justify-center font-bold text-slate-700 text-lg shadow-sm">
                {filteredStats[1].member.name.split(' ').pop()?.slice(0, 2)}
              </div>
              <span className="absolute -top-2 -right-2 bg-slate-300 text-slate-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                #2
              </span>
            </div>
            <span className="font-semibold text-xs text-slate-700 truncate w-full">
              {filteredStats[1].member.name}
            </span>
            <span className="text-xs text-slate-500 font-medium mt-0.5">
              {(filteredStats[1].totalContribution).toLocaleString('vi-VN')}đ
            </span>
            <div className="w-full bg-slate-100 h-16 rounded-t-xl mt-3 flex items-center justify-center text-slate-500 font-bold text-lg">
              2
            </div>
          </div>

          {/* 1st Place */}
          <div className="flex flex-col items-center justify-end text-center -translate-y-4">
            <Award className="w-8 h-8 text-amber-500 animate-bounce mb-1" />
            <div className="relative mb-2">
              <div className="w-18 h-18 rounded-full bg-amber-50 border-2 border-amber-400 flex items-center justify-center font-bold text-amber-800 text-xl shadow">
                {filteredStats[0].member.name.split(' ').pop()?.slice(0, 2)}
              </div>
              <span className="absolute -top-2 -right-2 bg-amber-400 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                #1
              </span>
            </div>
            <span className="font-bold text-sm text-slate-800 truncate w-full">
              {filteredStats[0].member.name}
            </span>
            <span className="text-xs font-bold text-amber-600 mt-0.5">
              {(filteredStats[0].totalContribution).toLocaleString('vi-VN')}đ
            </span>
            <div className="w-full bg-amber-100 h-24 rounded-t-xl mt-3 flex items-center justify-center text-amber-700 font-extrabold text-2xl shadow-inner">
              1
            </div>
          </div>

          {/* 3rd Place */}
          <div className="flex flex-col items-center justify-end text-center">
            <div className="relative mb-2">
              <div className="w-14 h-14 rounded-full bg-orange-50 border-2 border-orange-200 flex items-center justify-center font-bold text-orange-800 text-lg shadow-sm">
                {filteredStats[2].member.name.split(' ').pop()?.slice(0, 2)}
              </div>
              <span className="absolute -top-2 -right-2 bg-orange-300 text-orange-950 text-[10px] font-bold px-2 py-0.5 rounded-full">
                #3
              </span>
            </div>
            <span className="font-semibold text-xs text-slate-700 truncate w-full">
              {filteredStats[2].member.name}
            </span>
            <span className="text-xs text-slate-500 font-medium mt-0.5">
              {(filteredStats[2].totalContribution).toLocaleString('vi-VN')}đ
            </span>
            <div className="w-full bg-orange-50 h-12 rounded-t-xl mt-3 flex items-center justify-center text-orange-600 font-bold text-lg">
              3
            </div>
          </div>
        </div>
      )}

      {/* Responsive Table */}
      <div className="overflow-x-auto border border-slate-100 rounded-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-xs uppercase tracking-wider text-slate-500 font-semibold">
              <th className="px-6 py-4 text-center w-16">Hạng</th>
              <th className="px-6 py-4">Thành viên</th>
              <th className="px-6 py-4 text-center">Quỹ Tháng 7 (120k)</th>
              <th className="px-6 py-4 text-right">Phạt Chưa Đóng</th>
              <th className="px-6 py-4 text-right">Đã Đóng Phạt</th>
              <th className="px-6 py-4 text-right font-bold text-slate-700">Tổng Đóng Góp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredStats.map((stat, idx) => {
              const isTop3 = idx < 3 && searchTerm === '';
              const rankColor = 
                idx === 0 ? 'bg-amber-100 text-amber-800 font-bold' :
                idx === 1 ? 'bg-slate-100 text-slate-800 font-bold' :
                idx === 2 ? 'bg-orange-100 text-orange-800 font-bold' :
                'text-slate-500';

              return (
                <tr key={stat.member.id} className="hover:bg-slate-50/50 transition-colors">
                  {/* Rank */}
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs ${rankColor}`}>
                      {idx + 1}
                    </span>
                  </td>

                  {/* Name and Role */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs uppercase">
                        {stat.member.name.split(' ').pop()?.slice(0, 2)}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                          {stat.member.name}
                          {stat.member.isSpecial && (
                            <span className="text-[10px] bg-indigo-50 text-indigo-600 font-bold px-1.5 py-0.5 rounded border border-indigo-200/50">
                              Đặc biệt
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 font-medium">
                          {stat.member.role} • {stat.member.phone}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Monthly Fund Status */}
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      {stat.monthlyFundPaid ? (
                        <span className="bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full text-xs font-semibold border border-emerald-200/50 flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" />
                          Đã đóng
                        </span>
                      ) : (
                        <span className="bg-amber-50 text-amber-600 px-2.5 py-1 rounded-full text-xs font-semibold border border-amber-200/50 flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Chưa đóng
                        </span>
                      )}

                      {/* Admin Switch */}
                      {isAdmin && (
                        <button
                          onClick={() => handleToggleMonthlyFund(stat.member, stat.monthlyFundPaid)}
                          className={`p-1 rounded hover:bg-slate-100 transition-colors ${stat.monthlyFundPaid ? 'text-emerald-500' : 'text-slate-300 hover:text-slate-500'}`}
                          title={stat.monthlyFundPaid ? "Đã xác nhận đóng" : "Click để xác nhận đóng quỹ 120k"}
                        >
                          {stat.monthlyFundPaid ? (
                            <ToggleRight className="w-6 h-6 stroke-[1.5]" />
                          ) : (
                            <ToggleLeft className="w-6 h-6 stroke-[1.5]" />
                          )}
                        </button>
                      )}
                    </div>
                  </td>

                  {/* Outstanding Fines */}
                  <td className="px-6 py-4 text-right">
                    {stat.unpaidFinesCount > 0 ? (
                      <span className="text-red-600 font-semibold text-xs bg-red-50 border border-red-200/50 px-2 py-1 rounded-lg">
                        {stat.unpaidFinesAmount.toLocaleString('vi-VN')}đ ({stat.unpaidFinesCount})
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </td>

                  {/* Paid Fines */}
                  <td className="px-6 py-4 text-right text-slate-500">
                    {stat.paidFines > 0 ? (
                      <span className="font-medium text-xs">
                        {stat.paidFines.toLocaleString('vi-VN')}đ
                      </span>
                    ) : (
                      <span className="text-slate-300 text-xs">—</span>
                    )}
                  </td>

                  {/* Total overall contributions */}
                  <td className="px-6 py-4 text-right font-bold text-slate-800">
                    {stat.totalContribution > 0 ? (
                      <span>{stat.totalContribution.toLocaleString('vi-VN')}đ</span>
                    ) : (
                      <span className="text-slate-300">0đ</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Bottom info */}
      <div className="mt-4 flex items-center justify-between text-xs text-slate-400 px-2">
        <span>* Tổng đóng góp bao gồm: Quỹ tháng + Tiền phạt đã thu được.</span>
        <span>Hạn đóng quỹ tháng: Trước ngày 15 hàng tháng.</span>
      </div>
    </div>
  );
}
