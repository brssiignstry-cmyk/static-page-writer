import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { FolderKanban, Plus, Trash2, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarProps {
  onOpenAIGenerator: () => void;
}

export function Sidebar({ onOpenAIGenerator }: SidebarProps) {
  const { projects, activeProjectId, setActiveProject, addProject, deleteProject } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProjectName.trim()) {
      addProject(newProjectName.trim(), '');
      setNewProjectName('');
      setIsAdding(false);
    }
  };

  return (
    <div className="w-64 bg-gray-900 text-gray-300 flex flex-col h-screen border-r border-gray-800">
      <div className="p-4 border-b border-gray-800">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <FolderKanban className="w-6 h-6 text-indigo-400" />
          TaskFlow AI
        </h1>
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Projects</h2>
          <button
            onClick={() => setIsAdding(true)}
            className="p-1 hover:bg-gray-800 rounded text-gray-400 hover:text-white transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {isAdding && (
          <form onSubmit={handleAddProject} className="mb-4">
            <input
              type="text"
              autoFocus
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              onBlur={() => setIsAdding(false)}
              placeholder="Project name..."
              className="w-full bg-gray-800 text-white text-sm rounded px-3 py-2 border border-gray-700 focus:outline-none focus:border-indigo-500"
            />
          </form>
        )}

        <ul className="space-y-1">
          {projects.map((project) => (
            <li key={project.id} className="group flex items-center justify-between">
              <button
                onClick={() => setActiveProject(project.id)}
                className={cn(
                  "flex-1 text-left px-3 py-2 rounded text-sm truncate transition-colors",
                  activeProjectId === project.id
                    ? "bg-indigo-600 text-white"
                    : "hover:bg-gray-800 text-gray-300 hover:text-white"
                )}
              >
                {project.name}
              </button>
              <button
                onClick={() => deleteProject(project.id)}
                className="opacity-0 group-hover:opacity-100 p-2 text-gray-500 hover:text-red-400 transition-opacity"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          ))}
          {projects.length === 0 && !isAdding && (
            <li className="text-sm text-gray-500 italic px-3 py-2">No projects yet.</li>
          )}
        </ul>
      </div>

      <div className="p-4 border-t border-gray-800">
        <button
          onClick={onOpenAIGenerator}
          className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
        >
          <Sparkles className="w-4 h-4" />
          AI Project Generator
        </button>
      </div>
    </div>
  );
}
