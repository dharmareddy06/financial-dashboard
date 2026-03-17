import React from "react";
import Sidebar from "@/components/layout/Sidebar";
import Navbar from "@/components/layout/Navbar";
import { SearchProvider } from "@/context/SearchContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SearchProvider>
      <div className="min-h-screen bg-[#050505] text-white">
        <Navbar />
        <main className="pt-20 min-h-screen overflow-y-auto p-6 bg-[#0a0a0a]">
          {children}
        </main>
      </div>
    </SearchProvider>
  );
}
