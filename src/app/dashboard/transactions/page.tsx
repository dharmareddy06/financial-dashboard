"use client";

import { useState, useEffect } from "react";
import { Search, Filter, Calendar, ChevronDown, ArrowUpRight, ArrowDownLeft, Wallet } from "lucide-react";
import { useSearch } from "@/context/SearchContext";

export default function TransactionsPage() {
  const { globalSearchTerm } = useSearch();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [sortBy, setSortBy] = useState("date-desc");
  const [isAdvancedFilterOpen, setIsAdvancedFilterOpen] = useState(false);
  
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const resetFilters = () => {
    setSelectedCategory("All");
    setMinAmount("");
    setMaxAmount("");
    setSortBy("date-desc");
  };

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      try {
        const [incomeRes, expenseRes] = await Promise.all([
          fetch("/api/transactions?type=income"),
          fetch("/api/transactions?type=expense")
        ]);

        if (incomeRes.ok && expenseRes.ok) {
          const incomeData = await incomeRes.json();
          const expenseData = await expenseRes.json();
          
          const combined = [
            ...incomeData.map((item: any) => ({ ...item, type: 'income' })),
            ...expenseData.map((item: any) => ({ ...item, type: 'expense' }))
          ];
          
          setTransactions(combined);
        }
      } catch (err) {
        console.error("Failed to fetch transactions:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  const allCategories = Array.from(new Set(transactions.map(t => t.category))).sort();

  const filteredTransactions = transactions
    .filter(item => {
      const search = (searchTerm || globalSearchTerm).toLowerCase();
      const date = new Date(item.date);
      const amount = Number(item.amount) || 0;
      
      const matchesPeriod = date.getMonth() === selectedMonth && date.getFullYear() === selectedYear;
      const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
      const matchesMinAmount = minAmount === "" || amount >= Number(minAmount);
      const matchesMaxAmount = maxAmount === "" || amount <= Number(maxAmount);
      
      return matchesPeriod && matchesCategory && matchesMinAmount && matchesMaxAmount && (
        item.description?.toLowerCase().includes(search) ||
        item.category?.toLowerCase().includes(search)
      );
    })
    .sort((a, b) => {
      if (sortBy === "date-desc") return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === "date-asc") return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (sortBy === "amount-desc") return b.amount - a.amount;
      if (sortBy === "amount-asc") return a.amount - b.amount;
      return 0;
    });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Wallet className="text-blue-500" /> Transactions
          </h1>
          <p className="text-gray-400 mt-1">A unified view of all your financial activities.</p>
        </div>
        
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
      </div>

      <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/5">
        <div className="flex-1 flex items-center gap-3 bg-white/5 px-4 py-2 rounded-xl border border-white/10">
          <Search size={18} className="text-gray-400" />
          <input 
            type="text" 
            placeholder="Search all transactions..." 
            className="bg-transparent border-none outline-none text-sm w-full text-white placeholder:text-gray-600 font-medium" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          onClick={() => {
            if (isAdvancedFilterOpen) resetFilters();
            setIsAdvancedFilterOpen(!isAdvancedFilterOpen);
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all border ${isAdvancedFilterOpen ? "bg-blue-500/10 border-blue-500/50 text-blue-500" : "bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10"}`}
        >
          <Filter size={18} /> {isAdvancedFilterOpen ? "Hide Filters" : "Advanced Filters"}
        </button>
      </div>

      {isAdvancedFilterOpen && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-6 bg-white/5 rounded-2xl border border-white/10 animate-in slide-in-from-top-2 duration-300">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</label>
            <select 
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-white outline-none focus:border-blue-500/50 appearance-none hover:bg-white/10 transition-all cursor-pointer"
            >
              <option value="All" className="bg-[#0f0f0f]">All Categories</option>
              {allCategories.map(cat => (
                <option key={cat} value={cat} className="bg-[#0f0f0f]">{cat}</option>
              ))}
            </select>
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Min Amount</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
              <input 
                type="number" 
                placeholder="0.00"
                value={minAmount}
                onChange={(e) => setMinAmount(e.target.value)}
                className="w-full pl-7 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-white outline-none focus:border-blue-500/50 hover:bg-white/10 transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Max Amount</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
              <input 
                type="number" 
                placeholder="0.00"
                value={maxAmount}
                onChange={(e) => setMaxAmount(e.target.value)}
                className="w-full pl-7 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-white outline-none focus:border-blue-500/50 hover:bg-white/10 transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Sort By</label>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-white outline-none focus:border-blue-500/50 appearance-none hover:bg-white/10 transition-all cursor-pointer"
            >
              <option value="date-desc" className="bg-[#0f0f0f]">Newest First</option>
              <option value="date-asc" className="bg-[#0f0f0f]">Oldest First</option>
              <option value="amount-desc" className="bg-[#0f0f0f]">Highest Amount</option>
              <option value="amount-asc" className="bg-[#0f0f0f]">Lowest Amount</option>
            </select>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-white/5 bg-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5">
                <th className="px-8 py-5 text-sm font-bold text-gray-400 uppercase tracking-wider">Date</th>
                <th className="px-8 py-5 text-sm font-bold text-gray-400 uppercase tracking-wider">Description</th>
                <th className="px-8 py-5 text-sm font-bold text-gray-400 uppercase tracking-wider">Category</th>
                <th className="px-8 py-5 text-sm font-bold text-gray-400 uppercase tracking-wider text-center">Type</th>
                <th className="px-8 py-5 text-sm font-bold text-gray-400 uppercase tracking-wider text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-8 py-10 text-center text-gray-500 font-medium">Loading transactions...</td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-10 text-center text-gray-500 font-medium whitespace-nowrap overflow-hidden text-ellipsis">No transactions found for the selected filters.</td>
                </tr>
              ) : (
                filteredTransactions.map((item) => (
                  <tr key={item._id} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="px-8 py-5 text-white font-medium whitespace-nowrap">
                      {new Date(item.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-8 py-5 text-white font-bold">{item.description}</td>
                    <td className="px-8 py-5">
                      <span className="px-3 py-1 bg-white/5 rounded-full text-xs font-bold text-gray-400 border border-white/5 group-hover:border-white/10 transition-all">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex justify-center">
                        {item.type === 'income' ? (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full text-[10px] font-black uppercase tracking-tighter border border-emerald-500/20">
                            <ArrowUpRight size={12} strokeWidth={3} /> In
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-red-500/10 text-red-500 rounded-full text-[10px] font-black uppercase tracking-tighter border border-red-500/20">
                            <ArrowDownLeft size={12} strokeWidth={3} /> Out
                          </div>
                        )}
                      </div>
                    </td>
                    <td className={`px-8 py-5 text-right font-black text-lg ${item.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {item.type === 'income' ? '+' : '-'}${Number(item.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
