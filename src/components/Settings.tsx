import React from "react";
import { 
  Settings, 
  Timer, 
  Volume2, 
  Sparkles, 
  ShieldAlert, 
  Download, 
  Upload, 
  Check, 
  CheckCircle2,
  Trash2,
  RefreshCw,
  Info
} from "lucide-react";
import { AppSettings, SpaceTheme } from "../types";

interface SettingsProps {
  settings: AppSettings;
  setSettings: (s: AppSettings) => void;
  onExportData: () => void;
  onImportData: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onResetDatabase: () => void;
}

export default function SettingsView({
  settings,
  setSettings,
  onExportData,
  onImportData,
  onResetDatabase
}: SettingsProps) {
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleApplyPreset = (work: number, rest: number) => {
    setSettings({
      ...settings,
      pomodoroWorkMinutes: work,
      pomodoroBreakMinutes: rest
    });
    setSuccessMsg(`Preset changed: ${work}m focus, ${rest}m breathing break.`);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const themes: { id: SpaceTheme; name: string; desc: string; colors: string }[] = [
    { id: "modern-dark", name: "Midnight Deep", desc: "Dark theme designed for night coders.", colors: "bg-gradient-to-r from-violet-600 via-indigo-600 to-indigo-900" },
    { id: "cozy-sunset", name: "Sunset Calm", desc: "Warm dusky peach theme to soothe fatigue.", colors: "bg-gradient-to-r from-orange-500 via-rose-500 to-rose-900" },
    { id: "emerald-zen", name: "Forest Zen", desc: "Verdant botanical tones targeting calm focus.", colors: "bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-900" },
    { id: "nordic-light", name: "Nordic Clean", desc: "High contrast glowing minimal slate theme.", colors: "bg-gradient-to-r from-blue-300 via-slate-200 to-slate-400" },
  ];

  return (
    <div id="settings-screen-wrapper" className="max-w-4xl mx-auto p-6 space-y-6">
      
      {/* Settings Header banner */}
      <div className="bg-slate-900/40 p-6 rounded-3xl border border-slate-800/80 flex items-center gap-4">
        <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-2xl border border-indigo-500/20">
          <Settings className="w-6 h-6 animate-spin-slow" />
        </div>
        <div>
          <h2 className="font-sans font-bold text-xl text-white">System Controls</h2>
          <p className="text-slate-400 text-xs mt-0.5">Customize environment state parameters, theme parameters, backups, and audio thresholds.</p>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400 text-xs font-mono flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Grid segments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Pomodoro parameters section */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Timer className="w-5 h-5 text-indigo-400" />
            <h3 className="font-sans font-bold text-sm text-slate-200">Pomodoro Intervals</h3>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Focus Session Duration (Minutes)</label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="5"
                  max="120"
                  step="5"
                  value={settings.pomodoroWorkMinutes}
                  onChange={(e) => setSettings({ ...settings, pomodoroWorkMinutes: parseInt(e.target.value) })}
                  className="flex-1 accent-indigo-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
                />
                <span className="font-mono text-xs text-slate-200 bg-slate-950 px-2.5 py-1.5 rounded border border-slate-800 min-w-[50px] text-center font-bold">
                  {settings.pomodoroWorkMinutes}m
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Short Break Duration (Minutes)</label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="1"
                  max="30"
                  step="1"
                  value={settings.pomodoroBreakMinutes}
                  onChange={(e) => setSettings({ ...settings, pomodoroBreakMinutes: parseInt(e.target.value) })}
                  className="flex-1 accent-indigo-500 bg-slate-950 h-1.5 rounded-lg appearance-none cursor-pointer"
                />
                <span className="font-mono text-xs text-slate-200 bg-slate-950 px-2.5 py-1.5 rounded border border-slate-800 min-w-[50px] text-center font-bold">
                  {settings.pomodoroBreakMinutes}m
                </span>
              </div>
            </div>

            {/* Presets segment */}
            <div className="space-y-2 pt-2">
              <span className="block text-[10px] font-mono text-slate-500 uppercase font-bold">Quick Presets</span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleApplyPreset(25, 5)}
                  className="py-1.5 rounded-xl text-[10px] font-mono uppercase bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors"
                >
                  Classic (25/5)
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset(50, 10)}
                  className="py-1.5 rounded-xl text-[10px] font-mono uppercase bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors"
                >
                  Double (50/10)
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset(90, 15)}
                  className="py-1.5 rounded-xl text-[10px] font-mono uppercase bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors"
                >
                  Extreme (90/15)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Ambient controls parameters */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-indigo-400" />
            <h3 className="font-sans font-bold text-sm text-slate-200">System Integration</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-slate-950/60 border border-slate-800/60 rounded-xl">
              <div>
                <span className="block text-xs font-bold text-slate-300">Auditory Zen Feedback</span>
                <span className="block text-[10px] text-slate-500">Play procedural chime sounds on state changes</span>
              </div>
              <button
                onClick={() => setSettings({ ...settings, soundEnabled: !settings.soundEnabled })}
                className={`w-11 h-6 rounded-full transition-all duration-300 relative ${
                  settings.soundEnabled ? "bg-indigo-600" : "bg-slate-800"
                }`}
              >
                <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${
                  settings.soundEnabled ? "left-6" : "left-1"
                }`} />
              </button>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-950/60 border border-slate-800/60 rounded-xl">
              <div>
                <span className="block text-xs font-bold text-slate-300">Gemini AI Intelligence</span>
                <span className="block text-[10px] text-slate-500">Enable smart roadmap breakdown suggestions</span>
              </div>
              <button
                onClick={() => setSettings({ ...settings, aiIntegrationEnabled: !settings.aiIntegrationEnabled })}
                className={`w-11 h-6 rounded-full transition-all duration-300 relative ${
                  settings.aiIntegrationEnabled ? "bg-indigo-600" : "bg-slate-800"
                }`}
              >
                <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${
                  settings.aiIntegrationEnabled ? "left-6" : "left-1"
                }`} />
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Theme customization presets list */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-400" />
          <h3 className="font-sans font-bold text-sm text-slate-200">Environmental Visualizers</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {themes.map((t) => {
            const isSelected = settings.theme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setSettings({ ...settings, theme: t.id })}
                className={`p-4 rounded-2xl border text-left flex gap-3 transition-all relative overflow-hidden group ${
                  isSelected 
                    ? "border-indigo-500/60 bg-slate-950 ring-1 ring-indigo-500/10" 
                    : "border-slate-800/80 bg-slate-950/20 hover:border-slate-700/80 hover:bg-slate-950/40"
                }`}
              >
                <div className={`w-10 h-10 shrink-0 rounded-xl ${t.colors} group-hover:scale-105 duration-300 transition-transform flex items-center justify-center text-white`}>
                  {isSelected && <Check className="w-4 h-4" />}
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-200">{t.name}</span>
                  <span className="block text-[10px] text-slate-500 mt-1 leading-normal">{t.desc}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Data Backups Management */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-indigo-400" />
          <h3 className="font-sans font-bold text-sm text-slate-200">Backup Services & Hard Reset</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1.5">
          {/* Export JSON */}
          <button
            onClick={onExportData}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold font-mono uppercase tracking-wide bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-all shadow"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            Export Database (JSON)
          </button>

          {/* Import JSON */}
          <button
            onClick={triggerFilePicker}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold font-mono uppercase tracking-wide bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-all shadow"
          >
            <Upload className="w-3.5 h-3.5 text-indigo-400" />
            Import Database (JSON)
          </button>
          <input
            id="hidden-json-file-input"
            type="file"
            ref={fileInputRef}
            onChange={onImportData}
            accept=".json"
            className="hidden"
          />

          {/* Clear Database resets everything */}
          <button
            onClick={onResetDatabase}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold font-mono uppercase tracking-wide bg-red-950/15 hover:bg-red-950/30 border border-red-500/20 text-red-400 transition-all shadow"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Full Database Purge
          </button>
        </div>
      </div>

    </div>
  );
}
