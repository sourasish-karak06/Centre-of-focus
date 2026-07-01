import React from "react";
import { 
  Check, 
  Trash2, 
  Clock, 
  Calendar, 
  ArrowUpDown, 
  Edit3, 
  Tag, 
  ChevronsUpDown, 
  ChevronDown, 
  ChevronUp, 
  Undo2, 
  Plus, 
  AlertCircle,
  FolderMinus,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Task, Priority } from "../types";

interface TaskListProps {
  tasks: Task[];
  filterMode: string;
  searchQuery: string;
  onToggleComplete: (id: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onClearCompleted: () => void;
  onAddTaskClick: () => void;
  onBulkSelectDelete?: (ids: string[]) => void;
  onTaskReorder?: (startIndex: number, endIndex: number) => void;
}

export default function TaskList({
  tasks,
  filterMode,
  searchQuery,
  onToggleComplete,
  onToggleSubtask,
  onEditTask,
  onDeleteTask,
  onClearCompleted,
  onAddTaskClick,
  onBulkSelectDelete,
  onTaskReorder,
}: TaskListProps) {
  const [expandedTaskId, setExpandedTaskId] = React.useState<string | null>(null);
  const [selectedTaskIds, setSelectedTaskIds] = React.useState<string[]>([]);
  const [sortBy, setSortBy] = React.useState<"newest" | "oldest" | "priority" | "deadline">("newest");
  const [activeFilterTag, setActiveFilterTag] = React.useState<string | null>(null);

  // Get all unique tags across all tasks for easy quick filtering
  const allTags = React.useMemo(() => {
    const tagsSet = new Set<string>();
    tasks.forEach(t => t.tags?.forEach(tag => tagsSet.add(tag.toLowerCase())));
    return Array.from(tagsSet);
  }, [tasks]);

  // Handle multi-select mechanics
  const handleSelectTask = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedTaskIds((prev) => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSelectAllChecked = () => {
    const visibleIds = filteredTasks.map(t => t.id);
    if (selectedTaskIds.length === visibleIds.length) {
      setSelectedTaskIds([]);
    } else {
      setSelectedTaskIds(visibleIds);
    }
  };

  const handleBulkDelete = () => {
    if (onBulkSelectDelete && selectedTaskIds.length > 0) {
      onBulkSelectDelete(selectedTaskIds);
      setSelectedTaskIds([]);
    }
  };

  // Main task filtration algorithm
  const filteredTasks = React.useMemo(() => {
    let list = [...tasks];

    // Search bar filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(t => 
        t.title.toLowerCase().includes(q) || 
        t.description.toLowerCase().includes(q) ||
        t.tags?.some(tag => tag.toLowerCase().includes(q))
      );
    }

    // Tag specific filters
    if (activeFilterTag) {
      list = list.filter(t => t.tags?.map(x => x.toLowerCase()).includes(activeFilterTag));
    }

    // Sidebar filter tab modes
    if (filterMode === "important") {
      list = list.filter(t => t.priority === "High" && !t.completed);
    } else if (filterMode === "completed") {
      list = list.filter(t => t.completed);
    } else if (filterMode === "tasks") {
      // Show only active/pending
      list = list.filter(t => !t.completed);
    }

    // Sorting algorithm
    list.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case "oldest":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "deadline":
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        case "priority":
          const priorityWeight = { High: 3, Medium: 2, Low: 1 };
          return priorityWeight[b.priority] - priorityWeight[a.priority];
        default:
          return 0;
      }
    });

    return list;
  }, [tasks, filterMode, searchQuery, sortBy, activeFilterTag]);

  const priorityBadgeStyle = (priority: Priority) => {
    switch (priority) {
      case "High":
        return "bg-red-500/10 text-red-400 border border-red-500/20";
      case "Medium":
        return "bg-orange-500/10 text-orange-400 border border-orange-500/20";
      case "Low":
        return "bg-green-500/10 text-green-400 border border-green-500/20";
    }
  };

  // Reorder dragging handlers (Pure CSS list moving handles)
  const shiftTaskPosition = (index: number, direction: "up" | "down") => {
    if (!onTaskReorder) return;
    const offset = direction === "up" ? -1 : 1;
    const destIdx = index + offset;
    if (destIdx >= 0 && destIdx < filteredTasks.length) {
      // Find matching items in core database indexing
      const itemSrc = filteredTasks[index];
      const itemDest = filteredTasks[destIdx];
      const srcIdIdx = tasks.findIndex(t => t.id === itemSrc.id);
      const destIdIdx = tasks.findIndex(t => t.id === itemDest.id);
      onTaskReorder(srcIdIdx, destIdIdx);
    }
  };

  return (
    <div id="tasklist-container" className="max-w-4xl mx-auto p-6 space-y-6">
      
      {/* Filtering, tag controls, sorting controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/30 backdrop-blur-md p-4 rounded-3xl border border-slate-800/60">
        
        {/* Left Side: Tag filtration bubbles */}
        <div className="flex flex-wrap items-center gap-1.5 flex-1 select-none">
          <span className="font-mono text-[9px] text-slate-500 uppercase font-bold mr-2">Tags:</span>
          <button
            onClick={() => setActiveFilterTag(null)}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-mono uppercase tracking-wide transition-all ${
              activeFilterTag === null 
                ? "bg-slate-800 text-slate-100 border border-slate-700/60" 
                : "text-slate-500 hover:text-slate-300 bg-slate-950/20"
            }`}
          >
            ALL
          </button>
          
          {allTags.map((t) => (
            <button
              key={t}
              onClick={() => setActiveFilterTag(t === activeFilterTag ? null : t)}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-mono uppercase tracking-wide transition-all ${
                activeFilterTag === t 
                  ? "bg-indigo-500/15 text-indigo-400 border border-indigo-400/30" 
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
              }`}
            >
              #{t}
            </button>
          ))}
        </div>

        {/* Right Side: Sorting select block */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-2 rounded-2xl border border-slate-800 text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-indigo-400" />
            <select
              id="sort-select-dropdown"
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="bg-transparent text-slate-300 outline-none font-mono text-[10px] uppercase font-bold cursor-pointer"
            >
              <option value="newest" className="bg-slate-900">Newest Created</option>
              <option value="oldest" className="bg-slate-900">Oldest Created</option>
              <option value="deadline" className="bg-slate-900">Closest Due</option>
              <option value="priority" className="bg-slate-900">Higest Priority</option>
            </select>
          </div>

          {/* Bulk actions buttons */}
          {selectedTaskIds.length > 0 && (
            <button
              onClick={handleBulkDelete}
              className="bg-red-500/10 hover:bg-red-500/25 text-red-400 font-bold text-[10px] font-mono px-3.5 py-2.5 rounded-2xl border border-red-500/20 transition-all flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              BULK DELETE ({selectedTaskIds.length})
            </button>
          )}

          {filterMode === "completed" && filteredTasks.length > 0 && (
            <button
              id="bulk-clear-completed-btn"
              onClick={onClearCompleted}
              className="bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 font-bold text-[10px] font-mono px-3.5 py-2.5 rounded-2xl border border-slate-800 transition-all flex items-center gap-1.5"
            >
              <FolderMinus className="w-3.5 h-3.5" />
              CLEAR ARCHIVES
            </button>
          )}
        </div>

      </div>

      {/* Checklist Header Selection Options */}
      {filteredTasks.length > 0 && (
        <div className="flex items-center justify-between px-2 text-slate-500 text-[10px] font-mono uppercase font-bold select-none">
          <button 
            onClick={handleSelectAllChecked}
            className="flex items-center gap-1.5 hover:text-indigo-400 transition-colors"
          >
            <div className={`w-3 h-3 rounded-md border flex items-center justify-center transition-all ${
              selectedTaskIds.length === filteredTasks.length 
                ? "bg-indigo-500/20 border-indigo-400" 
                : "border-slate-700"
            }`}>
              {selectedTaskIds.length === filteredTasks.length && <Check className="w-2.5 h-2.5 text-indigo-400" />}
            </div>
            <span>Match toggle selection ({selectedTaskIds.length}/{filteredTasks.length})</span>
          </button>
          <span>Focus Roadmap Actions</span>
        </div>
      )}

      {/* Task List loop */}
      <div className="space-y-3.5">
        <AnimatePresence initial={false}>
          {filteredTasks.length === 0 ? (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900/10 border border-slate-800/80 rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-4"
            >
              <div className="p-4 rounded-full bg-slate-950/60 border border-slate-800 shadow">
                <FolderMinus className="w-8 h-8 text-slate-600 animate-pulse" />
              </div>
              <div>
                <h4 className="font-sans font-bold text-slate-300">Clean Focus Space</h4>
                <p className="text-slate-500 text-xs mt-1 max-w-sm mx-auto leading-relaxed">
                  No matches found for active query. Add action items or revise filters.
                </p>
              </div>
              <button
                onClick={onAddTaskClick}
                className="bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 font-bold font-mono text-[11px] px-5 py-2.5 rounded-2xl border border-indigo-500/20 transition-all"
              >
                STIMULATE FOCUS ITEM +
              </button>
            </motion.div>
          ) : (
            filteredTasks.map((t, idx) => {
              const isExpanded = expandedTaskId === t.id;
              const isSelected = selectedTaskIds.includes(t.id);
              const progressPercentage = t.subtasks.length > 0 
                ? Math.round((t.subtasks.filter(s => s.completed).length / t.subtasks.length) * 100) 
                : t.completed ? 100 : 0;

              return (
                <motion.div
                  layout
                  key={t.id}
                  id={`task-item-card-${t.id}`}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  className={`bg-slate-900/40 backdrop-blur-sm border rounded-2xl overflow-hidden transition-all duration-300 ${
                    isSelected 
                      ? "border-indigo-500/40 ring-1 ring-indigo-500/5 bg-slate-900/80" 
                      : t.completed
                        ? "border-slate-800/40 opacity-70"
                        : "border-slate-800/85 hover:border-slate-700/80"
                  }`}
                  onClick={() => setExpandedTaskId(isExpanded ? null : t.id)}
                >
                  <div className="p-4 sm:p-5 flex items-start gap-4 cursor-pointer select-none relative group">
                    
                    {/* Multi-select check checkboard box */}
                    <button
                      id={`task-multi-check-${t.id}`}
                      onClick={(e) => handleSelectTask(t.id, e)}
                      className={`w-4.5 h-4.5 rounded-lg border mt-1 flex items-center justify-center transition-all shrink-0 z-10 ${
                        isSelected 
                          ? "bg-indigo-600 border-indigo-500 text-white" 
                          : "border-slate-700 hover:border-indigo-500/50"
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3" />}
                    </button>

                    {/* Completion Circular button */}
                    <button
                      id={`task-complete-btn-${t.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleComplete(t.id);
                      }}
                      className={`w-6 h-6 rounded-full border flex items-center justify-center transition-all shrink-0 z-10 ${
                        t.completed
                          ? "bg-indigo-600/10 border-indigo-500 text-indigo-400"
                          : "border-slate-700 hover:border-indigo-400 hover:bg-slate-800"
                      }`}
                    >
                      {t.completed && <Check className="w-3.5 h-3.5" />}
                    </button>

                    {/* Task Title & Details */}
                    <div className="flex-1 space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className={`font-sans font-bold text-sm tracking-wide leading-snug break-words ${
                          t.completed 
                            ? "line-through text-slate-500 font-medium" 
                            : "text-slate-100"
                        }`}>
                          {t.title}
                        </h4>
                        
                        {/* Priority Badge */}
                        <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-lg font-mono ${priorityBadgeStyle(t.priority)}`}>
                          {t.priority}
                        </span>

                        {/* Tag badges */}
                        {t.tags?.map(tag => (
                          <span key={tag} className="text-[9px] font-mono text-slate-500 uppercase">
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <p className={`text-xs break-words max-w-xl transition-all ${
                        t.completed ? "text-slate-500" : "text-slate-400"
                      }`}>
                        {t.description || "No supplemental details provided."}
                      </p>

                      {/* Statistics: Due Date & subtask stats */}
                      <div className="flex flex-wrap items-center gap-4 text-[10px] font-mono text-slate-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-indigo-500/80" />
                          Due: {t.dueDate}
                        </span>

                        {t.subtasks.length > 0 && (
                          <span className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                            Subtasks progress: {progressPercentage}% ({t.subtasks.filter(s => s.completed).length}/{t.subtasks.length} done)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Right column interaction triggers (Reordering, Edit, Delete) */}
                    <div className="flex items-center gap-2 m-auto shrink-0 z-10 opacity-60 group-hover:opacity-100 transition-opacity">
                      {/* Reordering position shifters */}
                      {onTaskReorder && (
                        <div className="flex flex-col gap-0.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => shiftTaskPosition(idx, "up")}
                            disabled={idx === 0}
                            className="p-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800/60 text-slate-500 hover:text-white disabled:opacity-30 disabled:pointer-events-none"
                            title="Shift up in list sequence"
                          >
                            <ChevronUp className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => shiftTaskPosition(idx, "down")}
                            disabled={idx === filteredTasks.length - 1}
                            className="p-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800/60 text-slate-500 hover:text-white disabled:opacity-30 disabled:pointer-events-none"
                            title="Shift down in list sequence"
                          >
                            <ChevronDown className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      {/* Edit Button */}
                      <button
                        id={`task-edit-btn-${t.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditTask(t);
                        }}
                        className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-zinc-200 border border-slate-800/60 transition-all"
                        title="Edit properties"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete Button */}
                      <button
                        id={`task-delete-btn-${t.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteTask(t.id);
                        }}
                        className="p-2 rounded-xl bg-slate-950 hover:bg-red-900/40 text-slate-400 hover:text-red-400 border border-slate-800/60 transition-all"
                        title="Discard action"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>

                  {/* Expand subtasks details list drawer */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        exit={{ height: 0 }}
                        className="overflow-hidden bg-slate-950/40 border-t border-slate-800/50"
                      >
                        <div className="p-4 sm:p-5 space-y-3 pl-14 select-none">
                          <h5 className="font-mono text-[9px] text-slate-500 uppercase tracking-wider font-bold">
                            Active Roadmap Subtasks
                          </h5>
                          
                          {t.subtasks.length === 0 ? (
                            <p className="text-[11px] text-slate-600 font-mono italic">
                              No micro roadmap defined for this focus target. Edit to configure.
                            </p>
                          ) : (
                            <div className="space-y-2 max-w-xl">
                              {t.subtasks.map((sub) => (
                                <div
                                  key={sub.id}
                                  onClick={(e) => e.stopPropagation()}
                                  className="flex items-center gap-3 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/50"
                                >
                                  {/* Subtask Checkbox */}
                                  <button
                                    id={`subtask-check-${sub.id}`}
                                    onClick={() => onToggleSubtask(t.id, sub.id)}
                                    className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all shrink-0 ${
                                      sub.completed
                                        ? "bg-indigo-600 border-indigo-500 text-white"
                                        : "border-slate-700 hover:border-indigo-400"
                                    }`}
                                  >
                                    {sub.completed && <Check className="w-2.5 h-2.5" />}
                                  </button>

                                  <div className="flex-1 flex items-center justify-between gap-4 text-xs">
                                    <span className={`${
                                      sub.completed ? "line-through text-slate-500 font-medium" : "text-slate-300"
                                    }`}>
                                      {sub.title}
                                    </span>
                                    {sub.estimatedMinutes && (
                                      <span className="font-mono text-[9px] text-slate-500 bg-slate-950 border border-slate-800 px-1.5 py-0.5 rounded shrink-0">
                                        ⏱ {sub.estimatedMinutes}m
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
