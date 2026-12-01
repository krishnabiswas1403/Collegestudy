import React from 'react';
import { useTasks } from '../context/TaskContext';

export default function AnalyticsView() {
  const { stats } = useTasks();

  return (
    <div className="flex flex-col w-full gap-space-lg pb-space-2xl">
      <div>
        <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold">Academic Analytics & Insights</h1>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Pacing metrics, focus velocity, and study habits for Fall 2025.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
        <div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm">
          <div className="flex items-center gap-space-xs text-primary mb-2">
            <span className="material-symbols-outlined text-xl">speed</span>
            <span className="font-label-md text-label-md font-semibold">Velocity Rate</span>
          </div>
          <p className="font-display-lg text-display-lg font-bold text-on-surface">{stats.completionRate}%</p>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            {stats.completed} of {stats.total} total deliverables submitted on time.
          </p>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm">
          <div className="flex items-center gap-space-xs text-secondary mb-2">
            <span className="material-symbols-outlined text-xl">timer</span>
            <span className="font-label-md text-label-md font-semibold">Weekly Hours</span>
          </div>
          <p className="font-display-lg text-display-lg font-bold text-on-surface">{stats.hoursTracked}h</p>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            4.95 daily avg vs 5.0h target (99% adherence).
          </p>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm">
          <div className="flex items-center gap-space-xs text-orange-600 mb-2">
            <span className="material-symbols-outlined text-xl">local_fire_department</span>
            <span className="font-label-md text-label-md font-semibold">Study Streak</span>
          </div>
          <p className="font-display-lg text-display-lg font-bold text-on-surface">{stats.streakDays} Days</p>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Consistent activity logged across 12 consecutive study sessions.
          </p>
        </div>
      </div>
    </div>
  );
}
