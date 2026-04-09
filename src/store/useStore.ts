import { create } from 'zustand';
import { Project, Task, TaskStatus } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface AppState {
  projects: Project[];
  tasks: Task[];
  activeProjectId: string | null;
  setActiveProject: (id: string | null) => void;
  addProject: (name: string, description: string) => Project;
  deleteProject: (id: string) => void;
  addTask: (projectId: string, title: string, description: string, dependencies?: string[]) => Task;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  deleteTask: (taskId: string) => void;
  addTasksBulk: (tasks: Omit<Task, 'id' | 'createdAt'>[]) => void;
}

export const useStore = create<AppState>((set) => ({
  projects: [],
  tasks: [],
  activeProjectId: null,

  setActiveProject: (id) => set({ activeProjectId: id }),

  addProject: (name, description) => {
    const newProject: Project = {
      id: uuidv4(),
      name,
      description,
      createdAt: Date.now(),
    };
    set((state) => ({
      projects: [...state.projects, newProject],
      activeProjectId: newProject.id,
    }));
    return newProject;
  },

  deleteProject: (id) => set((state) => ({
    projects: state.projects.filter((p) => p.id !== id),
    tasks: state.tasks.filter((t) => t.projectId !== id),
    activeProjectId: state.activeProjectId === id ? null : state.activeProjectId,
  })),

  addTask: (projectId, title, description, dependencies = []) => {
    const newTask: Task = {
      id: uuidv4(),
      projectId,
      title,
      description,
      status: 'todo',
      dependencies,
      createdAt: Date.now(),
    };
    set((state) => ({ tasks: [...state.tasks, newTask] }));
    return newTask;
  },

  updateTaskStatus: (taskId, status) => set((state) => ({
    tasks: state.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
  })),

  deleteTask: (taskId) => set((state) => {
    // Also remove this task from other tasks' dependencies
    const updatedTasks = state.tasks
      .filter((t) => t.id !== taskId)
      .map((t) => ({
        ...t,
        dependencies: t.dependencies.filter((depId) => depId !== taskId),
      }));
    return { tasks: updatedTasks };
  }),

  addTasksBulk: (newTasks) => set((state) => {
    const tasksWithIds = newTasks.map((t) => ({
      ...t,
      id: uuidv4(),
      createdAt: Date.now(),
    }));
    return { tasks: [...state.tasks, ...tasksWithIds] };
  }),
}));
