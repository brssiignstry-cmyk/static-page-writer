import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Task, TaskStatus } from '../types';
import { Lock, Unlock, Trash2, Plus, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

export function TaskBoard() {
  const { projects, activeProjectId, tasks, updateTaskStatus, deleteTask, addTask } = useStore();
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [addingToStatus, setAddingToStatus] = useState<TaskStatus | null>(null);

  const activeProject = projects.find((p) => p.id === activeProjectId);
  const projectTasks = tasks.filter((t) => t.projectId === activeProjectId);

  if (!activeProject) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-gray-500 bg-gray-50">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8 text-gray-400" />
        </div>
        <h2 className="text-xl font-medium text-gray-700 mb-2">No Project Selected</h2>
        <p>Select a project from the sidebar or create a new one.</p>
      </div>
    );
  }

  const columns: { id: TaskStatus; title: string; color: string }[] = [
    { id: 'todo', title: 'To Do', color: 'bg-slate-100 border-slate-200' },
    { id: 'in-progress', title: 'In Progress', color: 'bg-blue-50 border-blue-100' },
    { id: 'done', title: 'Done', color: 'bg-green-50 border-green-100' },
  ];

  // Helper to check if a task is blocked
  const isTaskBlocked = (task: Task) => {
    if (task.dependencies.length === 0) return false;
    // It's blocked if ANY dependency is NOT 'done'
    return task.dependencies.some((depId) => {
      const depTask = tasks.find((t) => t.id === depId);
      return depTask && depTask.status !== 'done';
    });
  };

  const handleAddTask = (e: React.FormEvent, status: TaskStatus) => {
    e.preventDefault();
    if (newTaskTitle.trim()) {
      const task = addTask(activeProject.id, newTaskTitle.trim(), '');
      updateTaskStatus(task.id, status);
      setNewTaskTitle('');
      setAddingToStatus(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-screen bg-white overflow-hidden">
      <div className="px-8 py-6 border-b border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900">{activeProject.name}</h1>
        {activeProject.description && (
          <p className="text-gray-500 mt-1">{activeProject.description}</p>
        )}
      </div>

      <div className="flex-1 overflow-x-auto p-8">
        <div className="flex gap-6 h-full items-start min-w-max">
          {columns.map((col) => {
            const columnTasks = projectTasks.filter((t) => t.status === col.id);

            return (
              <div key={col.id} className={cn("w-80 rounded-xl border flex flex-col max-h-full", col.color)}>
                <div className="p-4 border-b border-black/5 flex items-center justify-between">
                  <h3 className="font-semibold text-gray-700">{col.title}</h3>
                  <span className="bg-black/5 text-gray-600 text-xs font-medium px-2 py-1 rounded-full">
                    {columnTasks.length}
                  </span>
                </div>

                <div className="p-3 flex-1 overflow-y-auto space-y-3">
                  {columnTasks.map((task) => {
                    const blocked = isTaskBlocked(task);
                    return (
                      <div
                        key={task.id}
                        className={cn(
                          "bg-white p-4 rounded-lg shadow-sm border transition-all",
                          blocked ? "border-orange-200 opacity-75" : "border-gray-200 hover:shadow-md"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h4 className={cn("font-medium text-sm", blocked ? "text-gray-500" : "text-gray-900")}>
                            {task.title}
                          </h4>
                          <button
                            onClick={() => deleteTask(task.id)}
                            className="text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        
                        {task.description && (
                          <p className="text-xs text-gray-500 mb-3 line-clamp-2">{task.description}</p>
                        )}

                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center gap-1">
                            {blocked ? (
                              <span className="flex items-center gap-1 text-xs font-medium text-orange-600 bg-orange-50 px-2 py-1 rounded">
                                <Lock className="w-3 h-3" /> Blocked
                              </span>
                            ) : task.dependencies.length > 0 ? (
                              <span className="flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
                                <Unlock className="w-3 h-3" /> Ready
                              </span>
                            ) : null}
                          </div>

                          <select
                            value={task.status}
                            onChange={(e) => updateTaskStatus(task.id, e.target.value as TaskStatus)}
                            disabled={blocked && task.status === 'todo'}
                            className="text-xs border-gray-200 rounded bg-gray-50 text-gray-700 py-1 px-2 outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                          >
                            <option value="todo">To Do</option>
                            <option value="in-progress">In Progress</option>
                            <option value="done">Done</option>
                          </select>
                        </div>
                      </div>
                    );
                  })}

                  {addingToStatus === col.id ? (
                    <form onSubmit={(e) => handleAddTask(e, col.id)} className="bg-white p-3 rounded-lg border border-indigo-200 shadow-sm">
                      <input
                        type="text"
                        autoFocus
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        placeholder="Task title..."
                        className="w-full text-sm border-none focus:ring-0 p-0 mb-2 outline-none"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setAddingToStatus(null)}
                          className="text-xs text-gray-500 hover:text-gray-700"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={!newTaskTitle.trim()}
                          className="text-xs bg-indigo-600 text-white px-2 py-1 rounded hover:bg-indigo-700 disabled:opacity-50"
                        >
                          Add
                        </button>
                      </div>
                    </form>
                  ) : (
                    <button
                      onClick={() => setAddingToStatus(col.id)}
                      className="w-full py-2 flex items-center justify-center gap-1 text-sm text-gray-500 hover:text-gray-700 hover:bg-black/5 rounded-lg transition-colors"
                    >
                      <Plus className="w-4 h-4" /> Add Task
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
