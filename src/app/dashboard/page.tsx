"use client";

import { useState, useEffect } from "react";
import { Wallet, ArrowUpRight, ArrowDownLeft, Target, Loader2, FileText, Calendar, ChevronDown } from "lucide-react";
import Link from "next/link";
import SummaryCard from "@/components/dashboard/SummaryCard";
import FinancialChart from "@/components/dashboard/FinancialChart";
import { useSearch } from "@/context/SearchContext";

export default function DashboardOverview() {
  const { globalSearchTerm } = useSearch();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [data, setData] = useState<{
    transactions: any[];
    chartData: any[];
    stats: {
      totalBalance: number;
      totalBalanceChange: string;
      monthlyIncome: number;
      monthlyIncomeChange: string;
      monthlyExpenses: number;
      monthlyExpensesChange: string;
      savingsGoal: number;
      savingsGoalChange: string;
      savingsGoalLeft: number;
    };
  }>({
    transactions: [],
    chartData: [],
    stats: { 
      totalBalance: 0, 
      totalBalanceChange: "0",
      monthlyIncome: 0, 
      monthlyIncomeChange: "0",
      monthlyExpenses: 0, 
      monthlyExpensesChange: "0",
      savingsGoal: 0,
      savingsGoalChange: "0",
      savingsGoalLeft: 0
    }
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/transactions");
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      const transactions = await res.json();
      
      if (Array.isArray(transactions)) {
        // Filter transactions for statistics
        const filteredForStats = transactions.filter(tx => {
          const d = new Date(tx.date);
          return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
        });

        const stats = filteredForStats.reduce((acc, tx) => {
          const amount = Number(tx.amount) || 0;
          if (tx.type === 'income') {
            acc.monthlyIncome += amount;
          } else {
            acc.monthlyExpenses += amount;
          }
          return acc;
        }, { monthlyIncome: 0, monthlyExpenses: 0 });

        // Calculate total balance (all time up to end of selected month)
        const totalBalance = transactions.reduce((acc, tx) => {
          const d = new Date(tx.date);
          const endOfSelected = new Date(selectedYear, selectedMonth + 1, 0);
          if (d <= endOfSelected) {
            const amount = Number(tx.amount) || 0;
            return tx.type === 'income' ? acc + amount : acc - amount;
          }
          return acc;
        }, 0);

        // Chart Data (Last 6 months based on selected period)
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const monthsToShow = Array.from({ length: 6 }, (_, i) => {
          const d = new Date(selectedYear, selectedMonth - i, 1);
          return {
            name: monthNames[d.getMonth()],
            month: d.getMonth(),
            year: d.getFullYear(),
            income: 0,
            expense: 0
          };
        }).reverse();

        transactions.forEach(tx => {
          const date = new Date(tx.date);
          const monthData = monthsToShow.find(m => m.month === date.getMonth() && m.year === date.getFullYear());
          if (monthData) {
            if (tx.type === "income") monthData.income += tx.amount;
            else monthData.expense += tx.amount;
          }
        });

        // Percentage calculations according to monthly income
        const calculateIncomeBasedPercent = (value: number) => {
          if (stats.monthlyIncome === 0) return "0";
          return ((value / stats.monthlyIncome) * 100).toFixed(1);
        };

        const savingsRate = stats.monthlyIncome > 0 
          ? (((stats.monthlyIncome - stats.monthlyExpenses) / stats.monthlyIncome) * 100).toFixed(1)
          : "0";

        // Goal Fetching
        let savingsGoalProgress = 0;
        let savingsGoalTarget = 0;
        let savingsGoalLeft = 0;
        try {
          const goalsRes = await fetch("/api/goals");
          if (goalsRes.ok) {
            const goals = await goalsRes.json();
            if (goals.length > 0) {
              const primaryGoal = goals[0];
              savingsGoalTarget = primaryGoal.targetAmount;
              savingsGoalProgress = Number(Math.min(100, (primaryGoal.currentAmount / primaryGoal.targetAmount) * 100).toFixed(1));
              savingsGoalLeft = Math.max(0, primaryGoal.targetAmount - primaryGoal.currentAmount);
            }
          }
        } catch (err) {
          console.error("Failed to fetch goals:", err);
        }

        setData({ 
          transactions, 
          chartData: monthsToShow,
          stats: {
            totalBalance,
            totalBalanceChange: savingsRate,
            monthlyIncome: stats.monthlyIncome,
            monthlyIncomeChange: "0",
            monthlyExpenses: stats.monthlyExpenses,
            monthlyExpensesChange: calculateIncomeBasedPercent(stats.monthlyExpenses),
            savingsGoal: savingsGoalTarget,
            savingsGoalChange: savingsGoalProgress.toString(),
            savingsGoalLeft
          } 
        });
      }
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const result = await res.json();
        setUser(result.user);
      }
    } catch (err) {
      console.error("Failed to fetch user:", err);
    }
  };

  useEffect(() => {
    fetchUser();
    fetchData();
  }, [selectedMonth, selectedYear]);

  const filteredTransactions = data.transactions.filter(tx => 
    tx.description?.toLowerCase().includes(globalSearchTerm.toLowerCase()) ||
    tx.category?.toLowerCase().includes(globalSearchTerm.toLowerCase())
  ).slice(0, 5); // Only show top 5 relevant recent transactions

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-500" size={48} />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard Overview</h1>
          <p className="text-gray-400 mt-1">Welcome back{user?.name ? `, ${user.name}` : ""}! Here's your financial pulse.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-blue-400 transition-colors" size={18} />
            <select 
              value={`${selectedYear}-${selectedMonth}`}
              onChange={(e) => {
                const [y, m] = e.target.value.split("-").map(Number);
                setSelectedYear(y);
                setSelectedMonth(m);
              }}
              className="pl-10 pr-10 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-white outline-none focus:border-blue-500/50 appearance-none hover:bg-white/10 transition-all cursor-pointer"
            >
              {Array.from({ length: 12 }, (_, i) => {
                const d = new Date();
                d.setMonth(d.getMonth() - i);
                return (
                  <option key={i} value={`${d.getFullYear()}-${d.getMonth()}`} className="bg-[#0f0f0f]">
                    {new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(d)}
                  </option>
                );
              })}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
          </div>

          <Link 
            href="/dashboard/reports"
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-600/20 active:scale-95 group"
          >
            <FileText size={18} className="group-hover:rotate-12 transition-transform" />
            Generate Report
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard 
          title="Total Balance" 
          amount={`$${data.stats.totalBalance.toLocaleString()}`} 
          change={data.stats.totalBalanceChange} 
          isPositive={Number(data.stats.totalBalanceChange) >= 0} 
          icon={Wallet} 
          color="text-blue-500 bg-blue-500" 
        />
        <SummaryCard 
          title="Monthly Income" 
          amount={`$${data.stats.monthlyIncome.toLocaleString()}`} 
          icon={ArrowUpRight} 
          color="text-emerald-500 bg-emerald-500" 
          showChange={false}
        />
        <SummaryCard 
          title="Monthly Expenses" 
          amount={`$${data.stats.monthlyExpenses.toLocaleString()}`} 
          change={data.stats.monthlyExpensesChange} 
          isPositive={Number(data.stats.monthlyExpensesChange) <= 0} 
          icon={ArrowDownLeft} 
          color="text-red-500 bg-red-500" 
        />
        <SummaryCard 
          title="Savings Goal" 
          amount={`$${data.stats.savingsGoal.toLocaleString()}`} 
          change={data.stats.savingsGoalChange} 
          subtext={`$${(data.stats.savingsGoalLeft || 0).toLocaleString()} left`}
          isCompletion={true}
          icon={Target} 
          color="text-orange-500 bg-orange-500" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <FinancialChart data={data.chartData} />
        </div>
        <div className="p-6 rounded-3xl border border-white/5 bg-white/5">
          <h3 className="text-xl font-bold mb-6 text-white">
            {globalSearchTerm ? `Search Results (${filteredTransactions.length})` : "Recent Transactions"}
          </h3>
          <div className="space-y-6">
            {filteredTransactions.length > 0 ? (
              filteredTransactions.map((tx, i) => (
                <div key={tx._id || i} className="flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border border-white/5 ${tx.type === "income" ? "text-emerald-500 bg-emerald-500/10" : "text-red-500 bg-red-500/10"}`}>
                      {tx.type === "income" ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors">{tx.description}</p>
                      <p className="text-xs text-gray-500">{new Date(tx.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <p className={`text-sm font-bold ${tx.type === "income" ? "text-emerald-500" : "text-white"}`}>
                    {tx.type === "income" ? "+" : "-"}${tx.amount.toLocaleString()}
                  </p>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-gray-500 italic">
                {globalSearchTerm ? `No transactions found for "${globalSearchTerm}"` : "No recent transactions found."}
              </div>
            )}
          </div>
          <button className="w-full mt-8 py-3 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-xl text-sm font-medium transition-colors border border-white/10">
            View All Transactions
          </button>
        </div>
      </div>
    </div>
  );
}

