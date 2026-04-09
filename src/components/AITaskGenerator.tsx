import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { generateProjectTasks } from '../lib/gemini';
import { X, Sparkles, Loader2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface AITaskGeneratorProps {
  onClose: () => void;
}

export function AITaskGenerator({ onClose }: AITaskGeneratorProps) {
  const { addProject, addTasksBulk } = useStore();
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim() || !projectDescription.trim()) return;

    setIsGenerating(true);
    setError(null);

    try {
      const generatedTasks = await generateProjectTasks(projectName, projectDescription);
      
      // Create the project
      const newProject = addProject(projectName, projectDescription);

      // Map tempIds to real UUIDs to preserve dependencies
      const idMap = new Map<string, string>();
      generatedTasks.forEach((t: any) => {
        idMap.set(t.tempId, uuidv4());
      });

      // Format tasks for the store
      const formattedTasks = generatedTasks.map((t: any) => ({
        id: idMap.get(t.tempId)!,
        projectId: newProject.id,
        title: t.title,
        description: t.description,
        status: 'todo' as const,
        dependencies: (t.dependencies || []).map((depId: string) => idMap.get(depId)).filter(Boolean),
      }));

      addTasksBulk(formattedTasks);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate tasks');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
          <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            AI Project Generator
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleGenerate} className="p-6 flex-1 overflow-y-auto">
          <div className="space-y-4">
            <div>
              <label htmlFor="projectName" className="block text-sm font-medium text-gray-700 mb-1">
                Project Name
              </label>
              <input
                id="projectName"
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g., Launch New Marketing Website"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                required
              />
            </div>

            <div>
              <label htmlFor="projectDescription" className="block text-sm font-medium text-gray-700 mb-1">
                Project Description & Goals
              </label>
              <textarea
                id="projectDescription"
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                placeholder="Describe what you want to build, key features, target audience, and any specific requirements..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all min-h-[150px] resize-y"
                required
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm border border-red-100">
                {error}
              </div>
            )}

            <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
              <h3 className="text-sm font-medium text-indigo-800 mb-2">How it works:</h3>
              <ul className="text-sm text-indigo-700 space-y-1 list-disc list-inside">
                <li>AI analyzes your project requirements</li>
                <li>Breaks the project down into actionable tasks</li>
                <li>Automatically identifies task dependencies</li>
                <li>Creates a ready-to-use Kanban board</li>
              </ul>
            </div>
          </div>
        </form>

        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !projectName.trim() || !projectDescription.trim()}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-medium rounded-lg flex items-center gap-2 transition-colors"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating Tasks...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Project Plan
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
