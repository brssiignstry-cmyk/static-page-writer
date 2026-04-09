import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { TaskBoard } from './TaskBoard';
import { AITaskGenerator } from './AITaskGenerator';

export function Layout() {
  const [isAIGeneratorOpen, setIsAIGeneratorOpen] = useState(false);

  return (
    <div className="flex h-screen bg-white overflow-hidden font-sans">
      <Sidebar onOpenAIGenerator={() => setIsAIGeneratorOpen(true)} />
      <TaskBoard />
      
      {isAIGeneratorOpen && (
        <AITaskGenerator onClose={() => setIsAIGeneratorOpen(false)} />
      )}
    </div>
  );
}
