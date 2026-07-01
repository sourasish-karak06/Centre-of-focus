import React from "react";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Flame, 
  Coffee, 
  Compass, 
  Sparkles,
  ChevronUp,
  ChevronDown,
  Volume2,
  VolumeX
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { PomodoroState, AppSettings } from "../types";
import { playZenChime, playTick } from "../utils/audio";

interface PomodoroTimerProps {
  pomodoro: PomodoroState;
  setPomodoro: React.Dispatch<React.SetStateAction<PomodoroState>>;
  settings: AppSettings;
  setSettings: (s: AppSettings) => void;
  onSessionComplete?: () => void;
}

export default function PomodoroTimer({
  pomodoro,
  setPomodoro,
  settings,
  setSettings,
  onSessionComplete
}: PomodoroTimerProps) {
  const timerRef = React.useRef<NodeJS.Timeout | null>(null);

  // Quick helper to fetch period in seconds based on active state / type
  const getDurationSeconds = (mode: "work" | "shortBreak" | "longBreak"): number => {
    switch (mode) {
      case "work":
        return settings.pomodoroWorkMinutes * 60;
      case "shortBreak":
        return settings.pomodoroBreakMinutes * 60;
      case "longBreak":
        return 15 * 60; // default 15 mins for long break
    }
  };

  const activeTotal = getDurationSeconds(pomodoro.mode);

  // Manage ticking interval
  React.useEffect(() => {
    if (pomodoro.isRunning) {
      timerRef.current = setInterval(() => {
        setPomodoro((prev) => {
          if (prev.timeLeft <= 1) {
            // Reached zero! Hand over complete action
            clearInterval(timerRef.current!);
            
            // Play chimes
            if (settings.soundEnabled) {
              playZenChime();
            }

            // Move to next logical stage
            const nextMode = prev.mode === "work" ? "shortBreak" : "work";
            const initialSeconds = nextMode === "work" 
              ? settings.pomodoroWorkMinutes * 60 
              : settings.pomodoroBreakMinutes * 60;

            const incrementSessions = prev.mode === "work" ? 1 : 0;
            
            // Notify parent about complete work session
            if (prev.mode === "work" && onSessionComplete) {
              setTimeout(() => {
                onSessionComplete();
              }, 50);
            }

            return {
              ...prev,
              mode: nextMode,
              timeLeft: initialSeconds,
              isRunning: false,
              sessionsCompletedToday: prev.sessionsCompletedToday + incrementSessions,
              totalWorkSessions: prev.totalWorkSessions + incrementSessions,
            };
          }

          // Subtle tick sounding (every 5 seconds or 1 minute, let's keep it quiet/customized)
          if (settings.soundEnabled && prev.timeLeft % 60 === 0) {
            playTick();
          }

          return {
            ...prev,
            timeLeft: prev.timeLeft - 1
          };
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [pomodoro.isRunning, settings.pomodoroWorkMinutes, settings.pomodoroBreakMinutes, settings.soundEnabled, onSessionComplete]);

  // Adjust remaining timer if user changes work/break minutes in settings screen
  React.useEffect(() => {
    setPomodoro((prev) => {
      // Only reset timeframe if we are NOT currently running
      if (!prev.isRunning) {
        return {
          ...prev,
          timeLeft: getDurationSeconds(prev.mode)
        };
      }
      return prev;
    });
  }, [settings.pomodoroWorkMinutes, settings.pomodoroBreakMinutes]);

  const handleStartStop = () => {
    setPomodoro((prev) => ({
      ...prev,
      isRunning: !prev.isRunning
    }));
  };

  const handleReset = () => {
    setPomodoro((prev) => ({
      ...prev,
      isRunning: false,
      timeLeft: getDurationSeconds(prev.mode)
    }));
  };

  const handleModeSwitch = (mode: "work" | "shortBreak" | "longBreak") => {
    setPomodoro((prev) => ({
      ...prev,
      isRunning: false,
      mode,
      timeLeft: getDurationSeconds(mode)
    }));
  };

  // Convert seconds into visual countdown clock (MM:SS)
  const formatTimeMinutes = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // SVG parameters for circular indicator
  const radius = 100;
  const stroke = 12;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - ((activeTotal - pomodoro.timeLeft) / activeTotal) * circumference;

  // Custom minute controls
  const incrementTime = () => {
    if (pomodoro.mode === "work") {
      setSettings({ ...settings, pomodoroWorkMinutes: Math.min(settings.pomodoroWorkMinutes + 5, 120) });
    } else {
      setSettings({ ...settings, pomodoroBreakMinutes: Math.min(settings.pomodoroBreakMinutes + 5, 60) });
    }
  };

  const decrementTime = () => {
    if (pomodoro.mode === "work") {
      setSettings({ ...settings, pomodoroWorkMinutes: Math.max(settings.pomodoroWorkMinutes - 5, 5) });
    } else {
      setSettings({ ...settings, pomodoroBreakMinutes: Math.max(settings.pomodoroBreakMinutes - 1, 1) });
    }
  };

  // Select border glow / theme based on active timer state
  const getTimerStyles = () => {
    switch (pomodoro.mode) {
      case "work":
        return {
          glow: "from-violet-500/30 to-indigo-500/30",
          ring: "text-violet-500",
          track: "stroke-slate-800",
          badgeBg: "bg-violet-500/10 text-violet-400 border border-violet-500/20",
          label: "In Deep Focus",
          iconColor: "text-violet-400"
        };
      case "shortBreak":
        return {
          glow: "from-emerald-500/30 to-teal-500/30",
          ring: "text-emerald-500",
          track: "stroke-slate-800",
          badgeBg: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
          label: "Short Breath",
          iconColor: "text-emerald-400"
        };
      case "longBreak":
        return {
          glow: "from-blue-500/30 to-cyan-500/30",
          ring: "text-blue-500",
          track: "stroke-slate-800",
          badgeBg: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
          label: "Deep Rest Re-charge",
          iconColor: "text-blue-400"
        };
    }
  };

  const styles = getTimerStyles();

  return (
    <div id="pomodoro-screen" className="max-w-4xl mx-auto p-6 flex flex-col items-center justify-center">
      {/* Container Card */}
      <div className="w-full relative overflow-hidden bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-8 shadow-2xl flex flex-col md:flex-row items-center gap-10">
        
        {/* Aesthetic Background Ambient Glow */}
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-tr ${styles.glow} w-80 h-80 rounded-full blur-[80px] opacity-40 duration-700 transition-all -z-10`} />

        {/* Circular Dial Column */}
        <div className="flex flex-col items-center shrink-0">
          <div className="relative w-64 h-64 flex items-center justify-center">
            {/* SVG Progress Ring */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                id="timer-track"
                strokeWidth={stroke}
                stroke="currentColor"
                fill="transparent"
                r={normalizedRadius}
                cx={radius}
                cy={radius}
                className={`text-slate-800 ${styles.track}`}
              />
              <motion.circle
                id="timer-progress"
                strokeWidth={stroke}
                strokeDasharray={circumference}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1, ease: "linear" }}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
                r={normalizedRadius}
                cx={radius}
                cy={radius}
                className={styles.ring}
              />
            </svg>

            {/* Countdown Text Inside Dial */}
            <div className="absolute text-center flex flex-col items-center">
              <span className="font-mono text-4xl font-extrabold text-white tracking-widest">{formatTimeMinutes(pomodoro.timeLeft)}</span>
              <span className={`text-[10px] font-mono tracking-widest uppercase mt-1 font-bold ${styles.iconColor}`}>
                {styles.label}
              </span>
            </div>
          </div>

          {/* Quick Adjustment Dial Controls */}
          <div className="flex items-center gap-5 mt-4">
            <button
              onClick={decrementTime}
              className="p-1.5 rounded-lg bg-slate-950/60 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-all"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
            <div className="font-mono text-xs text-slate-400">
              <span className="text-slate-200 font-bold">
                {pomodoro.mode === "work" ? settings.pomodoroWorkMinutes : settings.pomodoroBreakMinutes}
              </span> min preset
            </div>
            <button
              onClick={incrementTime}
              className="p-1.5 rounded-lg bg-slate-950/60 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-all"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Parameters & Presets panel on the right */}
        <div className="flex-1 flex flex-col gap-6 justify-between self-stretch">
          
          {/* Header & Modes tabs */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-sans font-bold text-xl text-white tracking-wide">Focus Module</h2>
              <span className="font-mono text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-400/20 px-2.5 py-0.5 rounded-full font-semibold uppercase tracking-wider">
                V3 Series
              </span>
            </div>

            {/* Mode Segment Picker */}
            <div className="grid grid-cols-3 gap-2 bg-slate-950/80 p-1 rounded-2xl border border-slate-800/80">
              <button
                onClick={() => handleModeSwitch("work")}
                className={`py-2 px-3 rounded-xl text-xs font-semibold tracking-wide transition-all duration-300 flex items-center justify-center gap-1.5 ${
                  pomodoro.mode === "work"
                    ? "bg-violet-600/25 text-violet-400 border border-violet-500/20"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/30"
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                Work
              </button>
              <button
                onClick={() => handleModeSwitch("shortBreak")}
                className={`py-2 px-3 rounded-xl text-xs font-semibold tracking-wide transition-all duration-300 flex items-center justify-center gap-1.5 ${
                  pomodoro.mode === "shortBreak"
                    ? "bg-emerald-600/25 text-emerald-400 border border-emerald-500/20"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/30"
                }`}
              >
                <Coffee className="w-3.5 h-3.5" />
                Short
              </button>
              <button
                onClick={() => handleModeSwitch("longBreak")}
                className={`py-2 px-3 rounded-xl text-xs font-semibold tracking-wide transition-all duration-300 flex items-center justify-center gap-1.5 ${
                  pomodoro.mode === "longBreak"
                    ? "bg-blue-600/25 text-blue-400 border border-blue-500/20"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/30"
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                Long
              </button>
            </div>
          </div>

          {/* Productivity Stats readout */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-950/40 border border-slate-800/60 rounded-2xl p-4">
              <span className="block text-[10px] font-mono text-slate-500 tracking-wider uppercase mb-1">Today's Sessions</span>
              <span id="sessions-today-count" className="font-mono text-2xl font-bold text-slate-200">{pomodoro.sessionsCompletedToday}</span>
            </div>
            <div className="bg-slate-950/40 border border-slate-800/60 rounded-2xl p-4">
              <span className="block text-[10px] font-mono text-slate-500 tracking-wider uppercase mb-1">Weekly focus blocks</span>
              <span className="font-mono text-2xl font-bold text-slate-200">{pomodoro.totalWorkSessions}</span>
            </div>
          </div>

          {/* Bottom Trigger Controls */}
          <div className="flex gap-3">
            {/* Play / pause button */}
            <button
              id="start-stop-timer-btn"
              onClick={handleStartStop}
              className={`flex-1 py-3 px-5 rounded-2xl text-sm font-bold tracking-wide transition-all duration-300 flex items-center justify-center gap-2 shadow-lg ${
                pomodoro.isRunning
                  ? "bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20"
                  : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20 hover:scale-[1.02]"
              }`}
            >
              {pomodoro.isRunning ? (
                <>
                  <Pause className="w-4 h-4 fill-red-400/10" />
                  Pause Interval
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  Initiate Lock-In
                </>
              )}
            </button>

            {/* Reset button */}
            <button
              id="reset-timer-btn"
              onClick={handleReset}
              className="px-4 py-3 rounded-2xl bg-slate-800/60 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 transition-all flex items-center justify-center"
              title="Reset dial sequence"
            >
              <RotateCcw className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
