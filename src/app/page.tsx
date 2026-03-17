import Link from "next/link";
import { ArrowRight, Wallet, TrendingUp, BarChart3, ShieldCheck } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white selection:bg-blue-500/30">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-6 border-b border-white/5 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3 text-2xl font-bold bg-gradient-to-r from-blue-500 to-emerald-500 bg-clip-text text-transparent">
          <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center text-white text-xs">FD</div>
          Wealth
        </div>
        <div className="flex items-center gap-6">
          <Link href="/login" className="text-gray-400 hover:text-white transition-colors font-medium">Login</Link>
          <Link href="/register" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all transform hover:scale-[1.02] active:scale-[0.98]">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative px-8 pt-24 pb-32 flex flex-col items-center text-center overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-600/20 blur-[120px] rounded-full -z-10"></div>
        
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-blue-400 text-sm font-medium mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
          Now open for private beta
        </div>

        <h1 className="text-6xl md:text-8xl font-black mb-8 tracking-tight max-w-5xl bg-gradient-to-b from-white to-gray-500 bg-clip-text text-transparent">
          Manage your wealth <br /> with intelligence.
        </h1>
        
        <p className="text-xl text-gray-400 max-w-2xl mb-12 leading-relaxed">
          The all-in-one financial dashboard designed for modern investors. Track every transaction, set ambitious goals, and generate professional reports in seconds.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Link href="/register" className="px-8 py-4 bg-white text-black rounded-2xl font-bold text-lg hover:bg-gray-200 transition-all transform hover:scale-[1.05] active:scale-[0.95] flex items-center gap-2">
            Start for free <ArrowRight size={20} />
          </Link>
          <Link href="/login" className="px-8 py-4 bg-white/5 border border-white/10 text-white rounded-2xl font-bold text-lg hover:bg-white/10 transition-all">
            View demo
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-8 py-32 border-t border-white/5 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { 
              icon: Wallet, 
              title: "Unified Tracking", 
              desc: "See all your income and expenses in one clean, centralized dashboard.",
              color: "text-blue-500"
            },
            { 
              icon: TrendingUp, 
              title: "Goal Oriented", 
              desc: "Set financial targets and watch your progress with beautiful visual indicators.",
              color: "text-emerald-500"
            },
            { 
              icon: BarChart3, 
              title: "Smart Analytics", 
              desc: "Deep dive into your spending habits with interactive charts and reports.",
              color: "text-orange-500"
            },
            { 
              icon: ShieldCheck, 
              title: "Secure by Default", 
              desc: "Bank-grade encryption and secure JWT authentication keeps your data private.",
              color: "text-indigo-500"
            }
          ].map((feature, i) => (
            <div key={i} className="p-8 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all hover:-translate-y-2 group">
              <div className={`p-4 rounded-2xl bg-white/5 w-fit ${feature.color} mb-6 group-hover:scale-110 transition-transform`}>
                <feature.icon size={28} />
              </div>
              <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
              <p className="text-gray-500 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="px-8 py-12 border-t border-white/5 text-center text-gray-600 text-sm">
        <p>&copy; {new Date().getFullYear()} Wealth Financial Dashboard. Built for professional wealth management.</p>
      </footer>
    </main>
  );
}
