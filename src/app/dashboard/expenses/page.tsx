"use client";

import { useState, useEffect } from "react";
import { Plus, ArrowDownLeft, Filter, Search, Calendar, ChevronDown } from "lucide-react";
import AddTransactionModal from "@/components/transactions/AddTransactionModal";
import { useSearch } from "@/context/SearchContext";

export default function ExpensesPage() {
  const { globalSearchTerm } = useSearch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [sortBy, setSortBy] = useState("date-desc");
  const [isAdvancedFilterOpen, setIsAdvancedFilterOpen] = useState(false);
  const [expenses, setExpenses] = useState<any[]>([]);

  const resetFilters = () => {
    setSelectedCategory("All");
    setMinAmount("");
    setMaxAmount("");
    setSortBy("date-desc");
  };
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/transactions?type=expense");
      
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      console.log("Response status:", res.status);
      const data = await res.json();
      console.log("Response data:", data);
      
      if (Array.isArray(data)) {
        setExpenses(data);
      } else {
        console.error("Expected an array of expenses, but got:", data);
        console.error("Stringified data:", JSON.stringify(data));
        setExpenses([]);
      }
    } catch (err) {
      console.error("Failed to fetch expenses:", err);
      setExpenses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const filteredExpenses = expenses
    .filter(expense => {
      const search = (searchTerm || globalSearchTerm).toLowerCase();
      const date = new Date(expense.date);
      const amount = Number(expense.amount) || 0;
      
      const matchesPeriod = date.getMonth() === selectedMonth && date.getFullYear() === selectedYear;
      const matchesCategory = selectedCategory === "All" || expense.category === selectedCategory;
      const matchesMinAmount = minAmount === "" || amount >= Number(minAmount);
      const matchesMaxAmount = maxAmount === "" || amount <= Number(maxAmount);

      return matchesPeriod && matchesCategory && matchesMinAmount && matchesMaxAmount && (
        expense.description?.toLowerCase().includes(search) ||
        expense.category?.toLowerCase().includes(search)
      );
    })
    .sort((a, b) => {
      if (sortBy === "date-desc") return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === "date-asc") return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (sortBy === "amount-desc") return b.amount - a.amount;
      if (sortBy === "amount-asc") return a.amount - b.amount;
      return 0;
    });

  const categories = ["Food", "Transport", "Shopping", "Utilities", "Entertainment", "Health", "Other"];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Expenses</h1>
          <p className="text-gray-400 mt-1">Track and manage your spending habits.</p>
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
              className="pl-10 pr-10 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-white outline-none focus:border-red-500/50 appearance-none hover:bg-white/10 transition-all cursor-pointer"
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

          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-600/20 active:scale-95"
          >
            <Plus size={20} /> Add Expense
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/5">
        <div className="flex-1 flex items-center gap-3 bg-white/5 px-4 py-2 rounded-xl border border-white/10">
          <Search size={18} className="text-gray-400" />
          <input 
            type="text" 
            placeholder="Search expenses..." 
            className="bg-transparent border-none outline-none text-sm w-full text-white" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          onClick={() => {
            if (isAdvancedFilterOpen) resetFilters();
            setIsAdvancedFilterOpen(!isAdvancedFilterOpen);
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all border ${isAdvancedFilterOpen ? "bg-red-500/10 border-red-500/50 text-red-500" : "bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10"}`}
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
              className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-white outline-none focus:border-red-500/50 appearance-none hover:bg-white/10 transition-all cursor-pointer"
            >
              <option value="All" className="bg-[#0f0f0f]">All Categories</option>
              {categories.map(cat => (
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
                className="w-full pl-7 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-white outline-none focus:border-red-500/50 hover:bg-white/10 transition-all"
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
                className="w-full pl-7 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-white outline-none focus:border-red-500/50 hover:bg-white/10 transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Sort By</label>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-white outline-none focus:border-red-500/50 appearance-none hover:bg-white/10 transition-all cursor-pointer"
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
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 text-gray-400 text-sm uppercase font-semibold">
              <th className="px-8 py-4">Description</th>
              <th className="px-8 py-4">Category</th>
              <th className="px-8 py-4">Date</th>
              <th className="px-8 py-4 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-8 py-6 h-12 bg-white/5"></td>
                  <td className="px-8 py-6 h-12 bg-white/5"></td>
                  <td className="px-8 py-6 h-12 bg-white/5"></td>
                  <td className="px-8 py-6 h-12 bg-white/5"></td>
                </tr>
              ))
            ) : (Array.isArray(filteredExpenses) && filteredExpenses.length > 0) ? (
              filteredExpenses.map((expense) => (
                <tr key={expense._id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center">
                        <ArrowDownLeft size={18} />
                      </div>
                      <span className="font-medium text-white">{expense.description}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-gray-400">{expense.category}</span>
                  </td>
                  <td className="px-8 py-5 text-gray-400 text-sm">
                    {new Date(expense.date).toLocaleDateString()}
                  </td>
                  <td className="px-8 py-5 text-right font-bold text-red-500">
                    -${expense.amount.toFixed(2)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-8 py-12 text-center text-gray-500 italic">
                  {(searchTerm || globalSearchTerm) ? `No results found for "${searchTerm || globalSearchTerm}"` : "No expenses found. Start adding some!"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <AddTransactionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchExpenses}
        defaultType="expense"
      />
    </div>
  );
}
