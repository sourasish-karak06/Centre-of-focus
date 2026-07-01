import React from "react";
import { 
  LayoutDashboard, 
  ListTodo, 
  AlertCircle, 
  CheckCircle2, 
  Timer, 
  Settings, 
  Flame,
  Menu,
  X,
  Target
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { DailyStreak } from "../types";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  streak: DailyStreak;
  pomodoroSessionsToday: number;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  streak, 
  pomodoroSessionsToday 
}: SidebarProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "tasks", label: "All Focus Tasks", icon: ListTodo },
    { id: "important", label: "Important Focus", icon: AlertCircle },
    { id: "completed", label: "Done & Archive", icon: CheckCircle2 },
    { id: "pomodoro", label: "Pomodoro Timer", icon: Timer },
    { id: "settings", label: "System Settings", icon: Settings },
  ];

  const sidebarContent = (
    <div id="sidebar-container" className="flex flex-col h-full bg-slate-900/60 backdrop-blur-xl border-r border-slate-800/80 p-5 text-slate-300">
      {/* Brand Header */}
      <div className="flex items-center gap-3 py-4 mb-6 border-b border-slate-800/50">
        <div className="p-2.5 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white shadow-lg shadow-indigo-500/20 ring-1 ring-white/10">
          <Target id="brand-logo" className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h1 className="font-sans font-bold text-lg text-white tracking-wide">Centre of Focus</h1>
          <span className="font-mono text-[10px] text-indigo-400 font-medium tracking-widest uppercase">Productivity OS</span>
        </div>
      </div>

      {/* Stats Quick Readout - Streak */}
      <div id="streak-panel" className="relative overflow-hidden mb-6 p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 border border-slate-800/80">
        <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl -z-10" />
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12 -translate-x-full transition-transform duration-1000 group-hover:translate-x-full" />
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-orange-500/15 text-orange-400">
            <Flame className="w-5 h-5 fill-orange-500/10 animate-bounce" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-medium">Daily Focus Streak</div>
            <div className="text-lg font-bold text-slate-200">{streak.count} {streak.count === 1 ? "Day" : "Days"}</div>
          </div>
        </div>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 space-y-1.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              id={`nav-item-${item.id}`}
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 relative group overflow-hidden ${
                isActive 
                  ? "text-white bg-slate-800/50 shadow-inner ring-1 ring-white/5" 
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/20"
              }`}
            >
              {/* Highlight background pill */}
              {isActive && (
                <motion.div
                  layoutId="activeSubMenu"
                  className="absolute inset-0 bg-gradient-to-r from-violet-600/10 via-indigo-600/10 to-transparent border-l-2 border-violet-500"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              
              <div className="flex items-center gap-3 relative z-10">
                <Icon className={`w-4.5 h-4.5 transition-colors duration-300 ${isActive ? "text-violet-400" : "text-slate-500 group-hover:text-slate-400"}`} />
                <span>{item.label}</span>
              </div>

              {/* Extra visual metadata pills */}
              {item.id === "pomodoro" && pomodoroSessionsToday > 0 && (
                <span className="relative z-10 font-mono text-[10px] bg-red-500/15 text-red-400 font-bold px-2 py-0.5 rounded-full ring-1 ring-red-500/20">
                  {pomodoroSessionsToday} done
                </span>
              )}

              {item.id === "important" && (
                <span className="hidden group-hover:block transition-all animate-fade-in relative z-10 w-2 h-2 rounded-full bg-red-400" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Minimal Status Card */}
      <div className="mt-auto pt-4 border-t border-slate-800/50 flex flex-col gap-1 text-[11px] text-slate-500 font-mono">
        <div>System Version v1.2</div>
        <div>Offline local cache active</div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header Toggle */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-slate-900/80 border-b border-slate-800 backdrop-blur-md sticky top-0 z-40 w-full">
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-indigo-600 text-white shadow-md shadow-indigo-500/20">
            <Target className="w-5 h-5" />
          </div>
          <span className="font-sans font-bold text-white tracking-wide text-sm">Centre of Focus</span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Quick streak on mobile */}
          <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-full border border-slate-700/50">
            <Flame className="w-4 h-4 text-orange-400 fill-orange-400/10" />
            <span className="font-mono text-xs text-slate-200 font-semibold">{streak.count}</span>
          </div>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all ring-1 ring-white/5"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Desktop Sidebar Sidebar always visible */}
      <aside className="hidden lg:block w-72 h-screen shrink-0 sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Slide-in */}
      <AnimatePresence>
        {isOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            {/* Backdrop black overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black"
            />

            {/* Sidebar drawer block */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-80 max-w-[85vw] h-full z-10"
            >
              {sidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
