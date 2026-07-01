import React from "react";
import { 
  X, 
  Sparkles, 
  Calendar, 
  Tag, 
  Plus, 
  Trash2, 
  CheckSquare, 
  AlertCircle,
  Clock,
  CheckCircle2,
  ListTodo
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Task, Priority, Subtask } from "../types";

interface TaskFormProps {
  task?: Task | null; // If editing
  onSave: (taskData: Omit<Task, "id" | "createdAt" | "completed"> & { id?: string }) => void;
  onClose: () => void;
  aiIntegrationEnabled: boolean;
}

export default function TaskForm({
  task,
  onSave,
  onClose,
  aiIntegrationEnabled,
}: TaskFormProps) {
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [dueDate, setDueDate] = React.useState("");
  const [priority, setPriority] = React.useState<Priority>("Medium");
  const [tagsInput, setTagsInput] = React.useState("");
  const [tags, setTags] = React.useState<string[]>([]);
  const [subtasks, setSubtasks] = React.useState<Omit<Subtask, "id" | "completed">[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = React.useState("");
  const [isAiBreakingDown, setIsAiBreakingDown] = React.useState(false);
  const [aiError, setAiError] = React.useState<string | null>(null);

  // Initialize form if editing task
  React.useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setDueDate(task.dueDate);
      setPriority(task.priority);
      setTags(task.tags);
      setSubtasks(task.subtasks.map(s => ({ title: s.title, estimatedMinutes: s.estimatedMinutes })));
    } else {
      // Default due date to today
      const today = new Date().toISOString().split("T")[0];
      setDueDate(today);
    }
  }, [task]);

  const handleAddTag = () => {
    const trimmed = tagsInput.trim().toLowerCase();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagsInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleAddSubtask = () => {
    const trimmed = newSubtaskTitle.trim();
    if (trimmed) {
      setSubtasks([...subtasks, { title: trimmed, estimatedMinutes: 15 }]);
      setNewSubtaskTitle("");
    }
  };

  const handleRemoveSubtask = (index: number) => {
    setSubtasks(subtasks.filter((_, i) => i !== index));
  };

  // Call server-side Gemini breakdown service
  const triggerAiBreakdown = async () => {
    if (!title.trim()) {
      setAiError("Please supply a task title first so Gemini can analyze it.");
      return;
    }

    setIsAiBreakingDown(true);
    setAiError(null);

    try {
      const response = await fetch("/api/ai/breakdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          priority,
          dueDate
        })
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.message || errJson.error || "Breakdown request failed.");
      }

      const info = await response.json();

      if (info.optimizedDescription) {
        setDescription(info.optimizedDescription);
      }
      if (info.suggestedTags && Array.isArray(info.suggestedTags)) {
        // Union tags
        const combined = Array.from(new Set([...tags, ...info.suggestedTags.map((t: string) => t.toLowerCase())]));
        setTags(combined);
      }
      if (info.subtasks && Array.isArray(info.subtasks)) {
        setSubtasks(info.subtasks.map((s: any) => ({
          title: s.title,
          estimatedMinutes: s.estimatedMinutes || 15
        })));
      }
    } catch (e: any) {
      console.error(e);
      setAiError(e.message || "Failed to trigger Gemini breakdown. Please verify key setup.");
    } finally {
      setIsAiBreakingDown(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      id: task?.id,
      title: title.trim(),
      description: description.trim(),
      dueDate,
      priority,
      tags,
      subtasks: subtasks.map((s, idx) => ({
        id: task?.subtasks[idx]?.id || Math.random().toString(36).substring(2, 9),
        title: s.title,
        completed: task?.subtasks[idx]?.completed || false,
        estimatedMinutes: s.estimatedMinutes || 15
      }))
    });
  };

  return (
    <div id="task-modal-wrapper" className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Background Dim Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-slate-950"
      />

      {/* Main dialog box */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 30 }}
        className="relative bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-xl shadow-2xl p-6 overflow-hidden max-h-[90vh] flex flex-col backdrop-blur-xl"
      >
        {/* Aesthetic Background accent blob */}
        <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-violet-600/10 to-indigo-600/10 rounded-full blur-3xl -z-10" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-950 text-indigo-400 border border-slate-800">
              <ListTodo className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="font-sans font-bold text-lg text-white">
                {task ? "Modify Focus Action" : "Create Focus Target"}
              </h2>
              <span className="font-mono text-[10px] text-slate-500 uppercase tracking-widest">
                Target definition form
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-950/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-all border border-slate-800"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Task Form content wrapper - scrollable */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-5 pr-1 py-1">
          {/* Main Title Input */}
          <div className="flex flex-col gap-1.5">
            <label id="lbl-task-title" className="font-mono text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Title of Activity</label>
            <div className="flex gap-2">
              <input
                id="task-title-input"
                type="text"
                required
                placeholder="Ex. Refactor auth controller or Polish header UI..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="flex-1 bg-slate-950 text-slate-100 placeholder-slate-600 text-sm px-4 py-3 rounded-xl border border-slate-800 outline-none focus:border-indigo-500/80 transition-all"
              />
              {aiIntegrationEnabled && (
                <button
                  id="gemini-ai-breakdown-btn"
                  type="button"
                  onClick={triggerAiBreakdown}
                  disabled={isAiBreakingDown || !title.trim()}
                  className={`px-4 rounded-xl flex items-center justify-center gap-2 text-xs font-bold font-mono transition-all duration-300 shadow ${
                    isAiBreakingDown
                      ? "bg-indigo-600/10 text-indigo-400 border border-indigo-500/10 animate-pulse"
                      : "bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500 hover:scale-[1.02] shadow-indigo-600/10"
                  } disabled:opacity-50 disabled:scale-100 disabled:pointer-events-none`}
                  title="Prompt Gemini for subtasks breakdown & optimized tags"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {isAiBreakingDown ? "Analyzing..." : "Gemini AI"}
                </button>
              )}
            </div>
          </div>

          {/* AI Success or Error banner */}
          {aiError && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <p>{aiError}</p>
            </div>
          )}

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Goal Description (Optimizable)</label>
            <textarea
              id="task-desc-input"
              rows={2}
              placeholder="Provide a solid context outline. AI can polish this..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-950 text-slate-100 placeholder-slate-600 text-sm p-4 rounded-xl border border-slate-800 outline-none focus:border-indigo-500/80 transition-all resize-none"
            />
          </div>

          {/* Metadata Row: Due Date & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] text-slate-400 uppercase tracking-wider font-semibold flex items-center gap-1.5">
                <Calendar className="w-3 h-3 text-indigo-400" /> Due Date
              </label>
              <input
                id="task-date-input"
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-slate-950 text-slate-100 text-sm px-4 py-2.5 rounded-xl border border-slate-800 outline-none focus:border-indigo-500/80 transition-all font-mono"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Priority Segment</label>
              <div className="grid grid-cols-3 gap-1 bg-slate-950/80 p-0.5 rounded-xl border border-slate-800">
                {(["Low", "Medium", "High"] as Priority[]).map((p) => {
                  const colors = {
                    Low: "hover:text-green-400 active:bg-green-500/10 checked:bg-green-500/10 selected:text-green-400",
                    Medium: "hover:text-orange-400",
                    High: "hover:text-red-400"
                  };
                  const activeStyle = priority === p
                    ? p === "High" 
                      ? "bg-red-500/15 text-red-400 border border-red-500/25"
                      : p === "Medium"
                        ? "bg-orange-500/15 text-orange-400 border border-orange-500/25"
                        : "bg-green-500/15 text-green-400 border border-green-500/25"
                    : "text-slate-500 hover:text-slate-300";

                  return (
                    <button
                      id={`priority-toggle-${p}`}
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${activeStyle}`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Tag Category Tags */}
          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[10px] text-slate-400 uppercase tracking-wider font-semibold flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-indigo-400" /> Category Tags
            </label>
            <div className="flex gap-2">
              <input
                id="task-tags-add-input"
                type="text"
                placeholder="Ex. coding, wellness, chores (Press enter or add)"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                className="flex-1 bg-slate-950 text-slate-100 placeholder-slate-600 text-sm px-4 py-2 rounded-xl border border-slate-800 outline-none focus:border-indigo-500/80 transition-all"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold px-4 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5"
              >
                Add
              </button>
            </div>
            {/* Tag List */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="flex items-center gap-1 text-[10px] font-mono bg-indigo-500/10 text-indigo-300 border border-indigo-500/15 px-2.5 py-0.5 rounded-full uppercase"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-red-400 font-bold ml-1 text-slate-500 transition-colors"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Subtasks breakdown panel */}
          <div className="flex flex-col gap-2 bg-slate-950/20 border border-slate-800/85 p-4 rounded-2xl relative">
            <label className="font-mono text-[10px] text-slate-400 uppercase tracking-wider font-semibold flex items-center gap-1.5">
              <CheckSquare className="w-3.5 h-3.5 text-indigo-400" /> Roadmap Subtasks ({subtasks.length})
            </label>
            
            <div className="flex gap-2">
              <input
                id="task-subtasks-add-input"
                type="text"
                placeholder="Ex. Draft mockup architecture..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                className="flex-1 bg-slate-950 text-slate-100 placeholder-slate-600 text-xs px-3.5 py-2.5 rounded-xl border border-slate-800 outline-none focus:border-indigo-500/80 transition-all animate-fade-in"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl transition-all"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* List of subtasks */}
            <div className="space-y-2 mt-2 max-h-40 overflow-y-auto pr-1">
              {subtasks.length === 0 ? (
                <p className="text-[11px] text-slate-500 text-center py-2 font-mono">
                  No roadmap subtasks configured yet
                </p>
              ) : (
                subtasks.map((sub, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-3 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800/60 text-xs text-slate-300 animate-slide-in-right"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] bg-slate-900 border border-slate-800 text-indigo-400 w-5 h-5 rounded-md flex items-center justify-center">
                        {index + 1}
                      </span>
                      <span>{sub.title}</span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-[10px] text-slate-500 bg-slate-900 border border-slate-800/60 px-1.5 py-0.5 rounded">
                        ~{sub.estimatedMinutes}m
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSubtask(index)}
                        className="text-slate-500 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Action Row */}
          <div className="flex gap-3 pt-3 border-t border-slate-800/60 shrink-0">
            <button
              id="task-cancel-btn"
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-5 rounded-xl text-xs font-bold tracking-wide text-slate-400 hover:text-slate-200 bg-slate-950 hover:bg-slate-800 border border-slate-800 transition-all font-mono"
            >
              Discard Changes
            </button>
            <button
              id="task-save-btn"
              type="submit"
              className="flex-1 py-3 px-5 rounded-xl text-xs font-bold tracking-wide text-white bg-indigo-600 hover:bg-indigo-500 hover:scale-[1.01] shadow-lg shadow-indigo-600/20 transition-all duration-300"
            >
              {task ? "Update Target" : "Instantiate Core Target"}
            </button>
          </div>

        </form>
      </motion.div>
    </div>
  );
}
