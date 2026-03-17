"use client";

import { useState } from "react";
import { X, TrendingUp, DollarSign } from "lucide-react";

interface AddSavingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  goal: any;
}

export default function AddSavingsModal({ isOpen, onClose, onSuccess, goal }: AddSavingsModalProps) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen || !goal) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const newAmount = goal.currentAmount + Number(amount);
      const res = await fetch(`/api/goals/${goal._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentAmount: newAmount }),
      });

      if (res.ok) {
        onSuccess();
        onClose();
        setAmount("");
      } else {
        const data = await res.json();
        setError(data.error || "Failed to update savings");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#050505]/80 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative w-full max-w-md bg-[#0a0a0a] rounded-[32px] border border-white/10 p-8 shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <TrendingUp className="text-orange-500" /> Add Savings
            </h2>
            <p className="text-gray-400 text-sm mt-1">Increment progress for "{goal.title}"</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-gray-400 transition-colors">
            <X size={24} />
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400 font-medium">Current Goal Progress</span>
              <span className="text-white font-black">${goal.currentAmount.toLocaleString()} / ${goal.targetAmount.toLocaleString()}</span>
            </div>
            
            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
              <div 
                className="h-full bg-orange-500 transition-all duration-500"
                style={{ width: `${Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)}%` }}
              ></div>
            </div>
          </div>

          <div className="space-y-4">
            <label className="block text-sm font-black text-gray-400 uppercase tracking-widest">Savings Amount</label>
            <div className="relative group">
              <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-orange-500 transition-colors">
                <DollarSign size={24} />
              </div>
              <input
                type="number"
                required
                step="0.01"
                min="0.01"
                placeholder="0.00"
                className="w-full pl-14 pr-6 py-5 rounded-[20px] bg-white/[0.03] border border-white/10 focus:border-orange-500/50 focus:bg-white/[0.05] focus:outline-none text-white text-2xl font-black transition-all appearance-none"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                autoFocus
              />
            </div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider text-center">This amount will be added to your current savings</p>
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white font-bold rounded-2xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-[2] py-4 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold rounded-2xl transition-all shadow-lg shadow-orange-900/20 active:scale-95 disabled:opacity-50"
            >
              {loading ? "Updating..." : "Add to Savings"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
