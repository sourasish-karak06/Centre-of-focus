import React from "react";
import { 
  Search, 
  Bell, 
  Mic, 
  MicOff, 
  Sparkles, 
  Laptop, 
  Compass, 
  Moon, 
  Sun,
  Flame,
  Volume2,
  VolumeX,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SpaceTheme, AppSettings } from "../types";

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  settings: AppSettings;
  setSettings: (settings: AppSettings) => void;
  activeVoiceState: boolean;
  toggleVoiceInput: () => void;
}

export default function Header({
  searchQuery,
  setSearchQuery,
  settings,
  setSettings,
  activeVoiceState,
  toggleVoiceInput,
}: HeaderProps) {
  const [time, setTime] = React.useState(new Date());
  const [showNotifications, setShowNotifications] = React.useState(false);
  const [notifications, setNotifications] = React.useState<string[]>([
    "Welcome to Centre of Focus OS.",
    "Pomodoro alert is primed with ambient chime.",
    "Gemini task engine is active.",
  ]);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const themes: { id: SpaceTheme; label: string; icon: any; color: string }[] = [
    { id: "modern-dark", label: "Midnight Deep", icon: Moon, color: "from-violet-500 to-indigo-600" },
    { id: "cozy-sunset", label: "Sunset Calm", icon: SunsetIcon, color: "from-orange-500 to-rose-600" },
    { id: "emerald-zen", label: "Forest Zen", icon: Compass, color: "from-emerald-500 to-teal-600" },
    { id: "nordic-light", label: "Nordic Clean", icon: Sun, color: "from-blue-400 to-slate-200" },
  ];

  function SunsetIcon(props: any) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
      >
        <path d="M12 2v2" />
        <path d="m4.93 4.93 1.41 1.41" />
        <path d="M20 12h2" />
        <path d="m19.07 4.93-1.41 1.41" />
        <path d="M15.9 22H8.1c-.5 0-.9-.4-1-.9l-.7-5.1C6 14.5 7 13 8.3 12.3c2.4-1.2 5-1.2 7.4 0 1.3.7 2.3 2.2 1.9 3.7l-.7 5.1c-.1.5-.5.9-1 .9Z" />
      </svg>
    );
  }

  return (
    <header className="flex flex-col md:flex-row md:items-center justify-between p-6 gap-4 border-b border-slate-800/50 bg-slate-900/40 backdrop-blur-md sticky top-0 z-30">
      {/* Search Input Section */}
      <div id="search-section" className="relative flex-1 max-w-md w-full">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
        <input
          id="global-search-input"
          type="text"
          placeholder="Examine & search any focus task..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-slate-950/60 hover:bg-slate-950/80 focus:bg-slate-950 text-sm text-slate-200 placeholder-slate-500 pl-11 pr-5 py-3 rounded-2xl border border-slate-800 transition-all duration-300 outline-none focus:border-indigo-500/80 focus:ring-2 focus:ring-indigo-500/10"
        />
        <AnimatePresence>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-200 px-2 py-0.5 rounded transition-all font-mono"
            >
              CLEAR
            </button>
          )}
        </AnimatePresence>
      </div>

      {/* Utilities Column */}
      <div className="flex items-center justify-between md:justify-end gap-5">
        {/* Real-time UTC Focus Clock */}
        <div id="system-time-display" className="hidden sm:flex flex-col text-right font-mono bg-slate-950/40 border border-slate-800/60 rounded-xl px-4 py-1.5 min-w-[140px]">
          <span className="text-sm font-bold text-slate-100 tracking-wider">
            {formatTime(time)}
          </span>
          <span className="text-[10px] font-medium text-slate-500">
            {formatDate(time)}
          </span>
        </div>

        {/* Ambient controls */}
        <div className="flex items-center gap-2 bg-slate-950/40 border border-slate-800/60 rounded-2xl p-1 shrink-0">
          {/* Sounds switch */}
          <button
            onClick={() => setSettings({ ...settings, soundEnabled: !settings.soundEnabled })}
            title={settings.soundEnabled ? "Mute Zen sounds" : "Enable Zen sounds"}
            className={`p-2 rounded-xl transition-all ${
              settings.soundEnabled 
                ? "bg-slate-800 text-indigo-400 shadow shadow-indigo-500/10" 
                : "text-slate-500 hover:bg-slate-800/50 hover:text-slate-400"
            }`}
          >
            {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Voice status */}
          <button
            onClick={toggleVoiceInput}
            title={activeVoiceState ? "Microphone active (listening)" : "Trigger voice dictate input"}
            className={`p-2 rounded-xl transition-all relative ${
              activeVoiceState
                ? "bg-red-500/15 text-red-400 border border-red-500/30 animate-pulse"
                : "text-slate-500 hover:bg-slate-800/50 hover:text-slate-400"
            }`}
          >
            {activeVoiceState ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            {activeVoiceState && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-slate-900" />
            )}
          </button>

          {/* AI Assist Flag */}
          <button
            onClick={() => setSettings({ ...settings, aiIntegrationEnabled: !settings.aiIntegrationEnabled })}
            title={settings.aiIntegrationEnabled ? "Gemini AI online" : "Gemini AI offline"}
            className={`p-2 rounded-xl transition-all ${
              settings.aiIntegrationEnabled 
                ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/20" 
                : "text-slate-600 line-through hover:text-slate-400"
            }`}
          >
            <Sparkles className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Themes Grid button */}
        <div className="relative group shrink-0">
          <div className="flex items-center gap-1.5 p-1 bg-slate-950/40 border border-slate-800/60 rounded-xl">
            {themes.map((t) => {
              const Icon = t.icon;
              const isSelected = settings.theme === t.id;
              return (
                <button
                  id={`theme-btn-${t.id}`}
                  key={t.id}
                  onClick={() => setSettings({ ...settings, theme: t.id })}
                  title={`Switch to ${t.label}`}
                  className={`p-1.5 rounded-lg transition-all relative ${
                    isSelected 
                      ? "text-white bg-slate-800 shadow shadow-slate-950" 
                      : "text-slate-500 hover:text-slate-300 hover:bg-slate-800/30"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {isSelected && (
                    <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-indigo-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Alarm Bell Button with Badge */}
        <div className="relative shrink-0">
          <button
            id="notification-bell-btn"
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-all border border-slate-800 relative ring-1 ring-white/5"
          >
            <Bell className="w-4.5 h-4.5" />
            {notifications.length > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-indigo-500 border-2 border-slate-900" />
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          <AnimatePresence>
            {showNotifications && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setShowNotifications(false)} 
                />
                <motion.div
                  initial={{ opacity: 0, y: 15, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 15, scale: 0.95 }}
                  className="absolute right-0 mt-3 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 overflow-hidden backdrop-blur-lg"
                >
                  <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-800">
                    <h3 className="font-sans font-semibold text-xs text-slate-200 tracking-wide">Focus OS log alerts</h3>
                    <button 
                      onClick={() => setNotifications([])}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 font-mono"
                    >
                      CLEAR ALL
                    </button>
                  </div>
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {notifications.length === 0 ? (
                      <div className="text-center py-6 text-xs text-slate-500 font-mono">
                        No pending alert notices
                      </div>
                    ) : (
                      notifications.map((notif, index) => (
                        <div key={index} className="flex gap-2.5 items-start text-xs text-slate-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                          <p className="leading-normal">{notif}</p>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* User profile avatar */}
        <div id="user-avatar-element" className="relative group hover:scale-105 transition-all">
          <div className="w-10 h-10 rounded-2xl overflow-hidden border border-slate-700/60 shadow bg-slate-950 flex items-center justify-center font-bold text-xs text-indigo-400 uppercase">
            SF
          </div>
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-slate-900" title="Core systems online" />
        </div>
      </div>
    </header>
  );
}
