"use client";

import { useState, useEffect } from "react";
import { 
  User, Mail, Lock, Shield, Bell, Save, Loader2, 
  CheckCircle2, AlertCircle, Info, ChevronRight,
  UserCircle, Settings2, Fingerprint, Globe, Camera, Trash2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import UserAvatar from "@/components/layout/UserAvatar";

type TabType = "general" | "security" | "notifications";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabType>("general");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    avatar: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          setFormData(prev => ({
            ...prev,
            name: data.user.name,
            email: data.user.email,
            avatar: data.user.avatar || "UserCircle",
          }));
        }
      } catch (err) {
        console.error("Failed to fetch user:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB limit for base64 storage
        setMessage({ text: "Image size too large (max 1MB)", type: "error" });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          avatar: formData.avatar,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage({ text: "Profile updated successfully", type: "success" });
        setTimeout(() => window.location.reload(), 1500); 
      } else {
        setMessage({ text: data.error || "Update failed", type: "error" });
      }
    } catch (err) {
      setMessage({ text: "An error occurred", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) {
      setMessage({ text: "Passwords do not match", type: "error" });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage({ text: "Password changed successfully", type: "success" });
        setFormData(prev => ({
          ...prev,
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        }));
      } else {
        setMessage({ text: data.error || "Password change failed", type: "error" });
      }
    } catch (err) {
      setMessage({ text: "An error occurred", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <Loader2 className="animate-spin text-blue-500" size={48} />
          <p className="text-gray-400 font-medium">Loading settings...</p>
        </motion.div>
      </div>
    );
  }

  const tabs = [
    { id: "general", label: "General", icon: UserCircle, color: "text-blue-500", bg: "bg-blue-500/10" },
    { id: "security", label: "Security", icon: Fingerprint, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { id: "notifications", label: "Notifications", icon: Bell, color: "text-orange-500", bg: "bg-orange-500/10" },
  ];

  const avatarIcons = [
    { id: "UserCircle", icon: UserCircle, color: "text-blue-400" },
    { id: "Settings2", icon: Settings2, color: "text-emerald-400" },
    { id: "Globe", icon: Globe, color: "text-purple-400" },
    { id: "Shield", icon: Shield, color: "text-red-400" },
    { id: "Fingerprint", icon: Fingerprint, color: "text-amber-400" },
    { id: "Bell", icon: Bell, color: "text-pink-400" },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-10 py-4 px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6"
      >
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight">Settings</h1>
          <p className="text-gray-400 mt-2 text-lg">Personalize your experience and account preferences.</p>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {message && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            className={`p-4 rounded-2xl flex items-center gap-3 border shadow-xl ${
              message.type === "success" 
                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" 
                : "bg-red-500/10 text-red-500 border-red-500/20"
            }`}
          >
            {message.type === "success" ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
            <p className="text-base font-bold">{message.text}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
        {/* Navigation Tabs */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-2"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl font-bold transition-all relative group overflow-hidden ${
                activeTab === tab.id 
                  ? "text-white bg-white/5 border border-white/10 shadow-lg shadow-black/20" 
                  : "text-gray-500 hover:text-white hover:bg-white/[0.03]"
              }`}
            >
              {activeTab === tab.id && (
                <motion.div 
                  layoutId="activeTabBg"
                  className="absolute inset-0 bg-gradient-to-r from-white/[0.05] to-transparent pointer-events-none"
                />
              )}
              <tab.icon size={20} className={activeTab === tab.id ? tab.color : "group-hover:text-white transition-colors"} />
              <span className="relative z-10">{tab.label}</span>
              {activeTab === tab.id && (
                <motion.div 
                  layoutId="activeIndicator"
                  className={`absolute right-0 w-1.5 h-6 rounded-l-full ${tab.bg.replace('/10', '')}`}
                  style={{ backgroundColor: `var(--${tab.color.split('-')[1]}-500)` }}
                />
              )}
            </button>
          ))}
        </motion.div>

        {/* Dynamic Content Area */}
        <div className="md:col-span-3">
          <AnimatePresence mode="wait">
            {activeTab === "general" && (
              <motion.div
                key="general"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="p-8 rounded-[2.5rem] border border-white/5 bg-[#0a0a0a] shadow-inner relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-[0.02] transition-opacity group-hover:opacity-[0.05]">
                    <UserCircle size={160} />
                  </div>
                  
                  <div className="flex items-center gap-2 mb-8">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-500">
                      <User size={20} />
                    </div>
                    <h3 className="text-2xl font-black text-white">Profile Details</h3>
                  </div>

                  <form onSubmit={handleUpdateProfile} className="space-y-10 relative z-10">
                    {/* Avatar Selection */}
                    <div className="space-y-6">
                      <label className="text-sm font-black text-gray-500 uppercase tracking-widest pl-1">Profile Identity</label>
                      
                      <div className="flex flex-col sm:flex-row items-center gap-8 p-6 rounded-3xl bg-white/[0.02] border border-white/5">
                        <div className="relative group/avatar">
                          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white border-2 border-white/10 shadow-2xl overflow-hidden">
                            {formData.avatar?.startsWith('data:image/') ? (
                              <img src={formData.avatar} alt="Current" className="w-full h-full object-cover" />
                            ) : (
                              <UserAvatar avatarName={formData.avatar} size={48} />
                            )}
                          </div>
                          <label className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover/avatar:opacity-100 transition-opacity cursor-pointer rounded-full">
                            <Camera size={24} className="text-white" />
                            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                          </label>
                        </div>

                        <div className="flex-1 space-y-4">
                          <p className="text-sm text-gray-400 font-medium">Choose a predefined icon or upload your own photo.</p>
                          <div className="flex flex-wrap gap-3">
                            {avatarIcons.map((avatar) => (
                              <motion.button
                                key={avatar.id}
                                type="button"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => setFormData({ ...formData, avatar: avatar.id })}
                                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all border ${
                                  formData.avatar === avatar.id 
                                    ? "border-blue-500 bg-blue-500/10" 
                                    : "border-white/10 bg-white/[0.02] hover:border-white/20"
                                }`}
                              >
                                <avatar.icon size={22} className={avatar.color} />
                              </motion.button>
                            ))}
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => setFormData({ ...formData, avatar: "" })}
                              className="w-12 h-12 rounded-xl flex items-center justify-center transition-all border border-white/10 bg-white/[0.02] hover:border-red-500/50 hover:bg-red-500/5 group/trash" title="Clear avatar"
                            >
                              <Trash2 size={20} className="text-gray-500 group-hover/trash:text-red-500" />
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-sm font-black text-gray-500 uppercase tracking-widest pl-1">Full Name</label>
                        <div className="relative group/input">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within/input:text-blue-500 transition-colors" size={18} />
                          <input 
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full bg-white/[0.02] border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:border-blue-500/50 focus:bg-white/[0.05] outline-none transition-all shadow-inner"
                            placeholder="Your Name"
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-sm font-black text-gray-500 uppercase tracking-widest pl-1">Email</label>
                        <div className="relative group/input">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within/input:text-blue-500 transition-colors" size={18} />
                          <input 
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full bg-white/[0.02] border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:border-blue-500/50 focus:bg-white/[0.05] outline-none transition-all shadow-inner"
                            placeholder="your@email.com"
                          />
                        </div>
                      </div>
                    </div>

                    <motion.button 
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={saving}
                      className="flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-blue-600/50 disabled:to-indigo-600/50 text-white font-black rounded-2xl transition-all shadow-2xl shadow-blue-900/40 min-w-[200px]"
                    >
                      {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                      Save Profile
                    </motion.button>
                  </form>
                </div>
              </motion.div>
            )
}

            {activeTab === "security" && (
              <motion.div
                key="security"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="p-8 rounded-[2.5rem] border border-white/5 bg-[#0a0a0a] shadow-inner relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-[0.02] transition-opacity group-hover:opacity-[0.05]">
                    <Shield size={160} />
                  </div>

                  <div className="flex items-center gap-2 mb-8">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                      <Lock size={20} />
                    </div>
                    <h3 className="text-2xl font-black text-white">Security & Password</h3>
                  </div>

                  <form onSubmit={handleChangePassword} className="space-y-8 relative z-10">
                    <div className="space-y-3 max-w-md">
                      <label className="text-sm font-black text-gray-500 uppercase tracking-widest pl-1">Current Password</label>
                      <input 
                        type="password"
                        value={formData.currentPassword}
                        onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                        className="w-full bg-white/[0.02] border border-white/10 rounded-2xl py-4 px-6 text-white focus:border-emerald-500/50 focus:bg-white/[0.05] outline-none transition-all shadow-inner"
                        placeholder="••••••••"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-sm font-black text-gray-500 uppercase tracking-widest pl-1">New Password</label>
                        <input 
                          type="password"
                          value={formData.newPassword}
                          onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                          className="w-full bg-white/[0.02] border border-white/10 rounded-2xl py-4 px-6 text-white focus:border-emerald-500/50 focus:bg-white/[0.05] outline-none transition-all shadow-inner"
                          placeholder="••••••••"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-sm font-black text-gray-500 uppercase tracking-widest pl-1">Confirm New Password</label>
                        <input 
                          type="password"
                          value={formData.confirmPassword}
                          onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                          className="w-full bg-white/[0.02] border border-white/10 rounded-2xl py-4 px-6 text-white focus:border-emerald-500/50 focus:bg-white/[0.05] outline-none transition-all shadow-inner"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>

                    <motion.button 
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={saving}
                      className="flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:from-emerald-600/50 disabled:to-teal-600/50 text-white font-black rounded-2xl transition-all shadow-2xl shadow-emerald-900/40 min-w-[200px]"
                    >
                      {saving ? <Loader2 className="animate-spin" size={20} /> : <Shield size={20} />}
                      Secure Update
                    </motion.button>
                  </form>
                </div>
              </motion.div>
            )}

            {activeTab === "notifications" && (
              <motion.div
                key="notifications"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="p-8 rounded-[2.5rem] border border-white/5 bg-[#0a0a0a] shadow-inner relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-[0.02] transition-opacity group-hover:opacity-[0.05]">
                    <Bell size={160} />
                  </div>

                  <div className="flex items-center gap-2 mb-8">
                    <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center text-orange-500">
                      <Settings2 size={20} />
                    </div>
                    <h3 className="text-2xl font-black text-white">Notification Preferences</h3>
                  </div>

                  <div className="space-y-4">
                    {[
                      { l: "Email Alerts", d: "Receive summaries of your monthly spending.", c: true },
                      { l: "Security Notifications", d: "Alerts for new logins and password changes.", c: true },
                      { l: "Budget Reminders", d: "Notifications when you reach 80% of a budget limit.", c: false },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-6 bg-white/[0.02] border border-white/5 rounded-3xl group/item hover:bg-white/[0.04] transition-all">
                        <div className="space-y-1">
                          <p className="font-bold text-white group-hover/item:text-orange-400 transition-colors">{item.l}</p>
                          <p className="text-xs text-gray-500">{item.d}</p>
                        </div>
                        <div className={`w-12 h-6 rounded-full p-1 transition-colors cursor-pointer ${item.c ? "bg-orange-600" : "bg-white/10"}`}>
                          <div className={`w-4 h-4 bg-white rounded-full transition-transform ${item.c ? "translate-x-6" : "translate-x-0"}`} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-10 p-6 bg-orange-500/5 border border-orange-500/10 rounded-3xl">
                    <p className="text-sm text-orange-500/80 font-medium">
                      Note: Notification settings are currently visual-only for the beta version.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

