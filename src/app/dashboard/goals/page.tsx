"use client";

import { useState, useEffect } from "react";
import { Plus, Target, TrendingUp, Calendar, Trash2 } from "lucide-react";
import AddGoalModal from "@/components/goals/AddGoalModal";
import AddSavingsModal from "@/components/goals/AddSavingsModal";

export default function GoalsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [goals, setGoals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSavingsModalOpen, setIsSavingsModalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<any>(null);

  const fetchGoals = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/goals");
      const data = await res.json();
      setGoals(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteGoal = async (id: string) => {
    if (!confirm("Are you sure you want to delete this goal?")) return;
    try {
      const res = await fetch(`/api/goals/${id}`, { method: "DELETE" });
      if (res.ok) fetchGoals();
    } catch (err) {
      console.error("Failed to delete goal:", err);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Target className="text-orange-500" /> Financial Goals
          </h1>
          <p className="text-gray-400 mt-1">Set targets and track your progress towards financial freedom.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-orange-600/20"
        >
          <Plus size={20} /> Create New Goal
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="h-64 rounded-3xl border border-white/5 bg-white/5 animate-pulse"></div>
          ))
        ) : goals.length === 0 ? (
          <div className="col-span-full py-20 text-center border-2 border-dashed border-white/5 rounded-3xl">
            <Target size={48} className="mx-auto text-gray-600 mb-4" />
            <p className="text-gray-500 text-lg">No goals yet. What are you saving for?</p>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="mt-4 text-orange-500 hover:underline font-medium"
            >
              Add your first goal
            </button>
          </div>
        ) : (
          goals.map((goal) => {
            const progress = (goal.currentAmount / goal.targetAmount) * 100;
            return (
              <div key={goal._id} className="p-6 rounded-3xl border border-white/5 bg-white/5 hover:border-white/10 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => handleDeleteGoal(goal._id)}
                    className="text-gray-500 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                
                <h3 className="text-xl font-bold text-white mb-2">{goal.title}</h3>
                <div className="flex items-center gap-4 text-sm text-gray-400 mb-6">
                  <span className="flex items-center gap-1"><TrendingUp size={14} /> ${goal.targetAmount.toLocaleString()}</span>
                  {goal.deadline && (
                    <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(goal.deadline).toLocaleDateString()}</span>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Progress</span>
                    <span className="text-white font-bold">{progress.toFixed(1)}%</span>
                  </div>
                  <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                    <div 
                      className="h-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-1000"
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs mt-2">
                    <span className="text-gray-500">${goal.currentAmount.toLocaleString()} saved</span>
                    <span className="text-gray-500">${(goal.targetAmount - goal.currentAmount).toLocaleString()} left</span>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    setSelectedGoal(goal);
                    setIsSavingsModalOpen(true);
                  }}
                  className="w-full mt-6 py-3 bg-white/5 hover:bg-orange-600/10 text-gray-400 hover:text-orange-500 rounded-xl text-sm font-semibold transition-all border border-white/10"
                >
                  Add Savings
                </button>
              </div>
            );
          })
        )}
      </div>

      <AddGoalModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchGoals}
      />

      <AddSavingsModal 
        isOpen={isSavingsModalOpen}
        onClose={() => setIsSavingsModalOpen(false)}
        onSuccess={fetchGoals}
        goal={selectedGoal}
      />
    </div>
  );
}
