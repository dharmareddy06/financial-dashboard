"use client";

import { useRef, useState } from "react";
import { Download, FileText, BarChart3, PieChart as PieChartIcon } from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from "recharts";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const barData = [
  { name: "Mon", amount: 400 },
  { name: "Tue", amount: 300 },
  { name: "Wed", amount: 500 },
  { name: "Thu", amount: 200 },
  { name: "Fri", amount: 600 },
  { name: "Sat", amount: 700 },
  { name: "Sun", amount: 450 },
];

const pieData = [
  { name: "Food", value: 400, color: "#3b82f6" },
  { name: "Transport", value: 300, color: "#10b981" },
  { name: "Entertainment", value: 300, color: "#f59e0b" },
  { name: "Utilities", value: 200, color: "#ef4444" },
  { name: "Shopping", value: 500, color: "#8b5cf6" },
];

export default function ReportsPage() {
  const reportRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);

  const downloadPDF = async () => {
    if (!reportRef.current) return;
    setLoading(true);
    try {
      const canvas = await html2canvas(reportRef.current, {
        backgroundColor: "#050505",
        scale: 2,
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save("financial-report.pdf");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <BarChart3 className="text-blue-500" /> Reports & Analytics
          </h1>
          <p className="text-gray-400 mt-1">Deep dive into your financial data and trends.</p>
        </div>
        <button 
          onClick={downloadPDF}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50"
        >
          {loading ? "Generating..." : <><Download size={20} /> Download PDF</>}
        </button>
      </div>

      <div ref={reportRef} className="space-y-8 p-4 bg-transparent rounded-3xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-8 rounded-3xl border border-white/5 bg-white/5">
            <h3 className="text-xl font-bold mb-8 text-white flex items-center gap-2">
              <FileText className="text-blue-400" size={20} /> Weekly Spending
            </h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff10" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#9ca3af", fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#9ca3af", fontSize: 12 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#111", border: "1px solid #ffffff10", borderRadius: "12px" }}
                  />
                  <Bar dataKey="amount" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-8 rounded-3xl border border-white/5 bg-white/5">
            <h3 className="text-xl font-bold mb-8 text-white flex items-center gap-2">
              <PieChartIcon className="text-emerald-400" size={20} /> Expense Breakdown
            </h3>
            <div className="h-[300px] w-full flex items-center">
              <div className="w-1/2 h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={8}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-1/2 space-y-4">
                {pieData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                      <span className="text-sm text-gray-400">{item.name}</span>
                    </div>
                    <span className="text-sm font-bold text-white">${item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 rounded-3xl border border-white/5 bg-white/5">
          <h3 className="text-xl font-bold mb-6 text-white">Monthly Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-1">
              <p className="text-gray-500 text-sm uppercase tracking-wider font-semibold">Total Revenue</p>
              <h4 className="text-4xl font-extrabold text-emerald-500">$12,450.00</h4>
              <p className="text-xs text-gray-400">+15% from last month</p>
            </div>
            <div className="space-y-1">
              <p className="text-gray-500 text-sm uppercase tracking-wider font-semibold">Total Spending</p>
              <h4 className="text-4xl font-extrabold text-red-500">$5,820.00</h4>
              <p className="text-xs text-gray-400">-5% from last month</p>
            </div>
            <div className="space-y-1">
              <p className="text-gray-500 text-sm uppercase tracking-wider font-semibold">Net Profit</p>
              <h4 className="text-4xl font-extrabold text-blue-500">$6,630.00</h4>
              <p className="text-xs text-gray-400">+22% from last month</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
