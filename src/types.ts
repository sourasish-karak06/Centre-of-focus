export type Priority = "Low" | "Medium" | "High";

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
  estimatedMinutes?: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  priority: Priority;
  tags: string[];
  completed: boolean;
  createdAt: string;
  subtasks: Subtask[];
  focusRatio?: number; // percentage of completed subtasks
}

export interface PomodoroState {
  mode: "work" | "shortBreak" | "longBreak";
  timeLeft: number; // in seconds
  isRunning: boolean;
  sessionsCompletedToday: number;
  totalWorkSessions: number;
}

export interface DailyStreak {
  count: number;
  lastActiveDate: string; // YYYY-MM-DD
}

export interface FocusAnalytics {
  weeklyFocus: string;
  priorityRecommendation: string[];
  coachingQuote: string;
}

export type SpaceTheme = "cozy-sunset" | "modern-dark" | "emerald-zen" | "nordic-light";

export interface AppSettings {
  theme: SpaceTheme;
  pomodoroWorkMinutes: number;
  pomodoroBreakMinutes: number;
  soundEnabled: boolean;
  aiIntegrationEnabled: boolean;
}
