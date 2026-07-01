import React from "react";
import { 
  Plus, 
  Sparkles, 
  Flame, 
  Trash2, 
  Undo2, 
  CheckCircle2, 
  Settings as SettingsIcon,
  Mic,
  AlertCircle,
  HelpCircle,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import TaskList from "./components/TaskList";
import TaskForm from "./components/TaskForm";
import PomodoroTimer from "./components/PomodoroTimer";
import SettingsView from "./components/Settings";
import { Task, DailyStreak, PomodoroState, AppSettings, Priority, SpaceTheme } from "./types";
import { playZenChime } from "./utils/audio";

// Seed initial task set on first visit
const INITIAL_TASKS: Task[] = [
  {
    id: "task-1",
    title: "Configure Centre of Focus workspace environment",
    description: "Launch your first Pomodoro block and set visual themes to lock in focus.",
    dueDate: new Date().toISOString().split("T")[0],
    priority: "High",
    tags: ["system", "startup"],
    completed: false,
    createdAt: new Date().toISOString(),
    subtasks: [
      { id: "sub-1-1", title: "Select Midnight Deep theme option", completed: true, estimatedMinutes: 5 },
      { id: "sub-1-2", title: "Check sound feedback limits", completed: false, estimatedMinutes: 5 },
    ]
  },
  {
    id: "task-2",
    title: "Complete initial 25-minute Pomodoro block",
    description: "Keep distractions zero, and trigger zen sound cues upon timer completion.",
    dueDate: new Date().toISOString().split("T")[0],
    priority: "Medium",
    tags: ["focus", "wellness"],
    completed: false,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    subtasks: []
  },
  {
    id: "task-3",
    title: "Query Gemini AI coach for productivity suggestions",
    description: "Request specialized roadmap advice based on your current agenda workload.",
    dueDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    priority: "High",
    tags: ["ai", "growth"],
    completed: false,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    subtasks: [
      { id: "sub-3-1", title: "Review tasks tags and descriptions", completed: false, estimatedMinutes: 10 }
    ]
  }
];

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = React.useState<string>("dashboard");
  const [searchQuery, setSearchQuery] = React.useState<string>("");

  // System Core states loaded from LocalStorage
  const [tasks, setTasks] = React.useState<Task[]>(() => {
    const saved = localStorage.getItem("focus_tasks");
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [streak, setStreak] = React.useState<DailyStreak>(() => {
    const saved = localStorage.getItem("focus_streak");
    return saved ? JSON.parse(saved) : { count: 1, lastActiveDate: new Date().toISOString().split("T")[0] };
  });

  const [pomodoro, setPomodoro] = React.useState<PomodoroState>(() => {
    const saved = localStorage.getItem("focus_pomodoro");
    return saved ? JSON.parse(saved) : {
      mode: "work",
      timeLeft: 25 * 60,
      isRunning: false,
      sessionsCompletedToday: 0,
      totalWorkSessions: 0
    };
  });

  const [settings, setSettings] = React.useState<AppSettings>(() => {
    const saved = localStorage.getItem("focus_settings");
    return saved ? JSON.parse(saved) : {
      theme: "modern-dark" as SpaceTheme,
      pomodoroWorkMinutes: 25,
      pomodoroBreakMinutes: 5,
      soundEnabled: true,
      aiIntegrationEnabled: true
    };
  });

  // UI state controllers
  const [isFormOpen, setIsFormOpen] = React.useState<boolean>(false);
  const [editingTask, setEditingTask] = React.useState<Task | null>(null);
  
  // Undo & Toast controllers
  const [lastDeletedTask, setLastDeletedTask] = React.useState<Task | null>(null);
  const [showUndoToast, setShowUndoToast] = React.useState<boolean>(false);
  const undoTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  // Confetti celebration state variables
  const [showConfetti, setShowConfetti] = React.useState<boolean>(false);

  // Web Speech API voice variables
  const [isListeningVoice, setIsListeningVoice] = React.useState<boolean>(false);
  const [voiceToastText, setVoiceToastText] = React.useState<string | null>(null);
  const recognitionRef = React.useRef<any>(null);

  // Sync state to local storage
  React.useEffect(() => {
    localStorage.setItem("focus_tasks", JSON.stringify(tasks));
  }, [tasks]);

  React.useEffect(() => {
    localStorage.setItem("focus_streak", JSON.stringify(streak));
  }, [streak]);

  React.useEffect(() => {
    localStorage.setItem("focus_pomodoro", JSON.stringify(pomodoro));
  }, [pomodoro]);

  React.useEffect(() => {
    localStorage.setItem("focus_settings", JSON.stringify(settings));
  }, [settings]);

  // Handle streak validation on module active
  React.useEffect(() => {
    const todayStr = new Date().toISOString().split("T")[0];
    if (streak.lastActiveDate !== todayStr) {
      const lastActive = new Date(streak.lastActiveDate);
      const today = new Date(todayStr);
      const diffDays = Math.floor((today.getTime() - lastActive.getTime()) / (1000 * 3600 * 24));

      if (diffDays === 1) {
        // Incremented consecutively! Keep active!
        setStreak({ count: streak.count + 1, lastActiveDate: todayStr });
      } else if (diffDays > 1) {
        // Reset streak due to missing daily lock-in window
        setStreak({ count: 1, lastActiveDate: todayStr });
      } else {
        // Same day, preserve active streak count
        setStreak({ ...streak, lastActiveDate: todayStr });
      }
    }
  }, []);

  // Web Speech API handler
  const toggleVoiceInput = () => {
    if (isListeningVoice) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListeningVoice(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceToastText("Web Speech API voice transcription not supported in current browser view.");
      setTimeout(() => setVoiceToastText(null), 4000);
      return;
    }

    try {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsListeningVoice(true);
        setVoiceToastText("Voice dictate active: Say 'add [Task title]' to trigger.");
      };

      rec.onerror = (event: any) => {
        console.error("Voice mic error:", event.error);
        setVoiceToastText(`Microphone error: ${event.error}`);
        setIsListeningVoice(false);
        setTimeout(() => setVoiceToastText(null), 3000);
      };

      rec.onend = () => {
        setIsListeningVoice(false);
      };

      rec.onresult = (event: any) => {
        const text: string = event.results[0][0].transcript;
        setVoiceToastText(`Heard transcript: "${text}"`);
        setTimeout(() => setVoiceToastText(null), 4000);

        // Core processing engine rules
        const lower = text.toLowerCase().trim();
        if (lower.startsWith("add task ") || lower.startsWith("add ")) {
          const content = text.replace(/^(add task |add )/i, "").trim();
          if (content) {
            const newTask: Task = {
              id: Math.random().toString(36).substring(2, 9),
              title: content.charAt(0).toUpperCase() + content.slice(1),
              description: "Voice generated task suggestion on " + new Date().toLocaleDateString(),
              dueDate: new Date().toISOString().split("T")[0],
              priority: "Medium",
              tags: ["voice"],
              completed: false,
              createdAt: new Date().toISOString(),
              subtasks: []
            };
            setTasks([newTask, ...tasks]);
            if (settings.soundEnabled) playZenChime();
          }
        }
      };

      recognitionRef.current = rec;
      rec.start();
    } catch (e: any) {
      setVoiceToastText("Voice microphone startup failed.");
      setTimeout(() => setVoiceToastText(null), 3000);
    }
  };

  // Callback: Complete visual block action celebration
  const handleToggleComplete = (id: string) => {
    const updated = tasks.map((t) => {
      if (t.id === id) {
        const nextCompleted = !t.completed;
        if (nextCompleted && settings.soundEnabled) {
          playZenChime();
        }
        return { 
          ...t, 
          completed: nextCompleted,
          // complete all subtasks when father complete
          subtasks: t.subtasks.map(s => ({ ...s, completed: nextCompleted }))
        };
      }
      return t;
    });

    setTasks(updated);

    // Confetti effect trigger if ALL visible tasks finished check!
    const activeTasksCount = updated.filter(u => !u.completed).length;
    if (activeTasksCount === 0 && updated.length > 0) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5500);
    }
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const nextSubtasks = t.subtasks.map(s => 
          s.id === subtaskId ? { ...s, completed: !s.completed } : s
        );
        const hasUnfinished = nextSubtasks.some(s => !s.completed);
        return {
          ...t,
          subtasks: nextSubtasks,
          // Auto-mark parent as completed if all subtasks are complete
          completed: !hasUnfinished && nextSubtasks.length > 0 ? true : t.completed
        };
      }
      return t;
    }));
  };

  // Add / Update Task Form handle
  const handleSaveTask = (taskData: Omit<Task, "id" | "createdAt" | "completed"> & { id?: string }) => {
    if (taskData.id) {
      // Editing
      setTasks(prev => prev.map(t => 
        t.id === taskData.id 
          ? { 
              ...t, 
              title: taskData.title,
              description: taskData.description,
              dueDate: taskData.dueDate,
              priority: taskData.priority,
              tags: taskData.tags,
              subtasks: taskData.subtasks as any
            } 
          : t
      ));
    } else {
      // Direct instantiating
      const newTask: Task = {
        id: Math.random().toString(36).substring(2, 9),
        title: taskData.title,
        description: taskData.description,
        dueDate: taskData.dueDate,
        priority: taskData.priority,
        tags: taskData.tags,
        completed: false,
        createdAt: new Date().toISOString(),
        subtasks: taskData.subtasks as any
      };
      setTasks([newTask, ...tasks]);
    }
    setIsFormOpen(false);
    setEditingTask(null);
    if (settings.soundEnabled) playZenChime();
  };

  // Task delete with undo mechanism
  const handleDeleteTask = (id: string) => {
    const target = tasks.find(t => t.id === id);
    if (target) {
      setLastDeletedTask(target);
      setTasks(prev => prev.filter(t => t.id !== id));
      setShowUndoToast(true);

      if (undoTimeoutRef.current) clearTimeout(undoTimeoutRef.current);
      undoTimeoutRef.current = setTimeout(() => {
        setShowUndoToast(false);
        setLastDeletedTask(null);
      }, 7000); // 7 second grace threshold for undo trigger
    }
  };

  const handleUndoDelete = () => {
    if (lastDeletedTask) {
      setTasks(prev => [lastDeletedTask, ...prev]);
      setShowUndoToast(false);
      setLastDeletedTask(null);
      if (settings.soundEnabled) playZenChime();
    }
  };

  // Bulk clearing archives
  const handleClearCompleted = () => {
    setTasks(prev => prev.filter(t => !t.completed));
  };

  const handleBulkSelectDelete = (ids: string[]) => {
    setTasks(prev => prev.filter(t => !ids.includes(t.id)));
  };

  const handleTaskReorder = (startIndex: number, endIndex: number) => {
    const result = Array.from(tasks);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    setTasks(result);
  };

  // Database actions: Import, Export, Purge
  const handleExportData = () => {
    const payload = JSON.stringify({ tasks, streak, pomodoro, settings }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `centre-of-focus-database-${new Date().toISOString().split("T")[0]}.json`;
    link.click();
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.tasks) setTasks(parsed.tasks);
        if (parsed.streak) setStreak(parsed.streak);
        if (parsed.pomodoro) setPomodoro(parsed.pomodoro);
        if (parsed.settings) setSettings(parsed.settings);
        
        playZenChime();
        alert("Productivity database loaded successfully!");
      } catch (err) {
        alert("Malformatted productivity JSON snapshot backup.");
      }
    };
    reader.readAsText(file);
  };

  const handleResetDatabase = () => {
    if (confirm("Are you sure you want to purge your entire focus database? This cannot be undone.")) {
      setTasks(INITIAL_TASKS);
      setStreak({ count: 1, lastActiveDate: new Date().toISOString().split("T")[0] });
      setPomodoro({
        mode: "work",
        timeLeft: 25 * 60,
        isRunning: false,
        sessionsCompletedToday: 0,
        totalWorkSessions: 0
      });
      localStorage.clear();
      playZenChime();
    }
  };

  // Sound triggering on Pomodoro done
  const handlePomodoroSessionCompleted = () => {
    // Notify streak increment
    setStreak(prev => ({
      ...prev,
      count: prev.count + 1
    }));
  };

  // Set visual gradient styles backdrops based on theme selection
  const getThemeBackground = () => {
    switch (settings.theme) {
      case "cozy-sunset":
        return "from-slate-950 via-rose-950/20 to-slate-950 text-slate-100";
      case "emerald-zen":
        return "from-slate-950 via-emerald-950/20 to-slate-950 text-slate-100";
      case "nordic-light":
        return "from-slate-900 via-blue-950/15 to-slate-900 text-slate-200";
      case "modern-dark":
      default:
        return "from-slate-950 via-indigo-950/20 to-slate-950 text-slate-100";
    }
  };

  return (
    <div className={`min-h-screen flex flex-col lg:flex-row bg-gradient-to-tr ${getThemeBackground()} selection:bg-indigo-500/30`}>
      
      {/* Visual Confetti Celebration Overlay */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden flex items-center justify-center">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-xs font-mono font-bold bg-indigo-600 border border-indigo-400 text-white rounded-full px-8 py-3 shadow-2xl animate-bounce">
            🎉 Lock-In Target Clear! All checklist tasks archived! 🎉
          </div>
          {/* Simulated Confetti showers */}
          {Array.from({ length: 90 }).map((_, i) => {
            const left = `${Math.random() * 100}%`;
            const duration = `${Math.random() * 3 + 2}s`;
            const delay = `${Math.random() * 2}s`;
            const color = ["#a855f7", "#ec4899", "#3b82f6", "#10b981", "#f59e0b"][Math.floor(Math.random() * 5)];
            const size = `${Math.random() * 8 + 4}px`;

            return (
              <div
                key={i}
                className="absolute top-0 rounded-full animate-fall"
                style={{
                  left,
                  width: size,
                  height: size,
                  backgroundColor: color,
                  animationDuration: duration,
                  animationDelay: delay,
                  opacity: Math.random() * 0.8 + 0.2,
                  zIndex: 40
                }}
              />
            );
          })}
        </div>
      )}

      {/* Sidebar container */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        streak={streak}
        pomodoroSessionsToday={pomodoro.sessionsCompletedToday}
      />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        
        {/* Header utilities bar */}
        <Header 
          searchQuery={searchQuery} 
          setSearchQuery={setSearchQuery} 
          settings={settings}
          setSettings={setSettings}
          activeVoiceState={isListeningVoice}
          toggleVoiceInput={toggleVoiceInput}
        />

        {/* Global Floating action button on bottom right */}
        <button
          id="flt-action-add-task-btn"
          onClick={() => {
            setEditingTask(null);
            setIsFormOpen(true);
          }}
          className="fixed bottom-6 right-6 z-40 p-4 rounded-full bg-indigo-600 hover:bg-indigo-500 hover:scale-105 active:scale-95 text-white shadow-2xl shadow-indigo-600/30 transition-all border border-indigo-400/20"
          title="Add focus target item"
        >
          <Plus className="w-6 h-6" />
        </button>

        {/* Custom audio dictate logs or error alerts */}
        <AnimatePresence>
          {voiceToastText && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.9 }}
              className="fixed bottom-24 right-6 z-40 max-w-sm bg-slate-900/90 border border-slate-800/80 rounded-2xl p-4 shadow-2xl backdrop-blur flex items-center gap-3"
            >
              <Mic className="w-5 h-5 text-red-400 animate-pulse shrink-0" />
              <div className="text-xs font-mono text-slate-300">
                {voiceToastText}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Undo Action dialog bar */}
        <AnimatePresence>
          {showUndoToast && lastDeletedTask && (
            <motion.div
              initial={{ opacity: 0, x: 100, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.95 }}
              className="fixed bottom-24 right-6 z-40 max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl backdrop-blur-md flex flex-col gap-3"
            >
              <div className="flex gap-2.5 items-start">
                <div className="p-1 rounded-lg bg-orange-500/10 text-orange-400">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-200">Dispatched complete</span>
                  <p className="text-[11px] text-slate-400 mt-0.5 break-words">
                    "{lastDeletedTask.title}" has been removed.
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  id="undo-operation-btn"
                  onClick={handleUndoDelete}
                  className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold font-mono text-[10px] tracking-wide transition-all uppercase flex items-center justify-center gap-1.5"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  Undo Delete Action
                </button>
                <button
                  onClick={() => setShowUndoToast(false)}
                  className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-500 hover:text-slate-200 transition-all border border-slate-800/60"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic Inner Workspace panel */}
        <main className="flex-1 overflow-y-auto pb-24">
          <AnimatePresence mode="wait">
            {activeTab === "dashboard" && (
              <motion.div
                key="dashboard-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <Dashboard 
                  tasks={tasks}
                  streak={streak}
                  pomodoroSessionsToday={pomodoro.sessionsCompletedToday}
                  onNavigateTab={setActiveTab}
                  aiIntegrationEnabled={settings.aiIntegrationEnabled}
                />
              </motion.div>
            )}

            {(activeTab === "tasks" || activeTab === "important" || activeTab === "completed") && (
              <motion.div
                key={`${activeTab}-tab`}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <div className="max-w-4xl mx-auto px-6 pt-6">
                  <h2 className="font-sans font-extrabold text-2xl text-white tracking-wide uppercase">
                    {activeTab === "tasks" ? "Active Agenda Targets" : activeTab === "important" ? "Critical Targets" : "Archive Log Area"}
                  </h2>
                  <p className="text-slate-500 text-xs mt-1">
                    {activeTab === "tasks" ? "Manage focus action entries. Click a card to expand subtasks details." : activeTab === "important" ? "Priority High list elements currently pending attention." : "History archive logs."}
                  </p>
                </div>
                
                <TaskList
                  tasks={tasks}
                  filterMode={activeTab}
                  searchQuery={searchQuery}
                  onToggleComplete={handleToggleComplete}
                  onToggleSubtask={handleToggleSubtask}
                  onEditTask={(task) => {
                    setEditingTask(task);
                    setIsFormOpen(true);
                  }}
                  onDeleteTask={handleDeleteTask}
                  onClearCompleted={handleClearCompleted}
                  onAddTaskClick={() => {
                    setEditingTask(null);
                    setIsFormOpen(true);
                  }}
                  onBulkSelectDelete={handleBulkSelectDelete}
                  onTaskReorder={handleTaskReorder}
                />
              </motion.div>
            )}

            {activeTab === "pomodoro" && (
              <motion.div
                key="pomodoro-timer-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <PomodoroTimer 
                  pomodoro={pomodoro}
                  setPomodoro={setPomodoro}
                  settings={settings}
                  setSettings={setSettings}
                  onSessionComplete={handlePomodoroSessionCompleted}
                />
              </motion.div>
            )}

            {activeTab === "settings" && (
              <motion.div
                key="settings-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <SettingsView 
                  settings={settings}
                  setSettings={setSettings}
                  onExportData={handleExportData}
                  onImportData={handleImportData}
                  onResetDatabase={handleResetDatabase}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Floating task build/edit form popup drawer */}
        <AnimatePresence>
          {isFormOpen && (
            <TaskForm 
              task={editingTask}
              onSave={handleSaveTask}
              onClose={() => {
                setIsFormOpen(false);
                setEditingTask(null);
              }}
              aiIntegrationEnabled={settings.aiIntegrationEnabled}
            />
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
