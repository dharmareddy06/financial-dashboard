import { LucideIcon } from "lucide-react";

interface SummaryCardProps {
  title: string;
  amount: string;
  change?: string;
  isPositive?: boolean;
  icon: LucideIcon;
  color: string;
  showChange?: boolean;
  isCompletion?: boolean;
  suffix?: string;
  subtext?: string;
}

export default function SummaryCard({ 
  title, 
  amount, 
  change, 
  isPositive, 
  icon: Icon, 
  color,
  showChange = true,
  isCompletion = false,
  suffix = "%",
  subtext
}: SummaryCardProps) {
  return (
    <div className="p-6 rounded-3xl border border-white/5 bg-white/5 backdrop-blur-sm hover:border-white/10 transition-all group">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-2xl ${color} bg-opacity-10 text-opacity-100`}>
          <Icon size={24} />
        </div>
        {showChange && change !== undefined && (
          <div className="text-right">
            <div className={`text-sm font-bold ${isCompletion ? "text-orange-400" : isPositive ? "text-emerald-500" : "text-red-500"}`}>
              {isCompletion ? "" : isPositive ? "+" : "-"}{change}{suffix}
              {isCompletion && " Done"}
            </div>
            {subtext && (
              <div className="text-[10px] text-gray-500 font-bold uppercase tracking-tight mt-0.5 whitespace-nowrap">
                {subtext}
              </div>
            )}
          </div>
        )}
      </div>
      <div>
        <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-white group-hover:scale-[1.02] transition-transform origin-left">
          {amount}
        </h3>
      </div>
    </div>
  );
}
