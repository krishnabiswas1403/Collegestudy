import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import TaskModal from '../tasks/TaskModal';

export default function AppLayout({ children }) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-surface font-body-md text-on-surface antialiased flex flex-col">
      {/* Sidebar (Desktop persistent + Mobile drawer) */}
      <Sidebar
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="lg:pl-64 flex flex-col flex-1">
        <Header onMenuClick={() => setIsMobileSidebarOpen(true)} />
        <main className="w-full pt-16 bg-surface min-h-[calc(100vh-4rem)] px-gutter-mobile sm:px-gutter py-space-lg flex-1">
          {children}
        </main>
      </div>

      {/* Global Task Modal */}
      <TaskModal />
    </div>
  );
}
