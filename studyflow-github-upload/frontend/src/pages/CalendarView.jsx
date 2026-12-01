import React from 'react';
import { useTasks } from '../context/TaskContext';

export default function CalendarView() {
  const { tasks, openCreateModal } = useTasks();

  const days = ['Mon, Oct 20', 'Tue, Oct 21', 'Wed, Oct 22', 'Thu, Oct 23', 'Fri, Oct 24', 'Sat, Oct 25', 'Sun, Oct 26'];

  return (
    <div className="flex flex-col w-full gap-space-lg pb-space-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold">Academic Calendar</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Fall 2025 · Week 6 Course Schedule & Assignment Deadlines
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-space-xs bg-primary hover:bg-primary-container text-on-primary px-space-md py-space-sm rounded-lg font-label-lg text-label-lg shadow-sm transition-all self-start sm:self-auto font-semibold"
        >
          <span className="material-symbols-outlined text-base">add</span>
          <span>Add Event</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-7 gap-space-sm">
        {days.map((day, idx) => {
          const isToday = idx === 1; // Tuesday
          return (
            <div
              key={day}
              className={`rounded-xl p-space-sm min-h-[360px] flex flex-col gap-space-sm ${
                isToday
                  ? 'bg-primary-fixed/20 border-2 border-primary/40'
                  : 'bg-surface-container-lowest shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between pb-1 border-b border-surface-container">
                <span className={`font-label-md text-label-md ${isToday ? 'text-primary font-bold' : 'text-on-surface font-semibold'}`}>
                  {day.split(',')[0]}
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">{day.split(' ')[2]}</span>
              </div>

              {/* Sample events for the day */}
              {idx === 0 && (
                <div className="p-2 rounded-lg bg-surface-container-low text-xs border-l-2 border-primary">
                  <p className="font-semibold text-on-surface">CS 106B Lecture</p>
                  <p className="text-on-surface-variant text-[11px]">09:00 - 10:20 AM</p>
                </div>
              )}

              {idx === 1 && (
                <>
                  <div className="p-2 rounded-lg bg-primary-fixed/40 text-xs border-l-2 border-primary">
                    <p className="font-semibold text-primary">CS 106B Lecture</p>
                    <p className="text-on-surface-variant text-[11px]">09:00 - 10:20 AM</p>
                  </div>
                  <div className="p-2 rounded-lg bg-secondary-fixed/50 text-xs border-l-2 border-secondary">
                    <p className="font-semibold text-secondary">MATH 51 Section</p>
                    <p className="text-on-surface-variant text-[11px]">02:00 - 03:30 PM</p>
                  </div>
                </>
              )}

              {idx === 2 && (
                <div className="p-2 rounded-lg bg-error-container/40 text-xs border-l-2 border-error">
                  <p className="font-semibold text-error">CS 106B Lab Due</p>
                  <p className="text-on-surface-variant text-[11px]">11:59 PM</p>
                </div>
              )}

              {idx === 3 && (
                <div className="p-2 rounded-lg bg-amber-100 text-xs border-l-2 border-amber-600">
                  <p className="font-semibold text-amber-900">MATH 51 PSet Due</p>
                  <p className="text-on-surface-variant text-[11px]">05:00 PM</p>
                </div>
              )}

              {idx === 4 && (
                <div className="p-2 rounded-lg bg-sky-100 text-xs border-l-2 border-sky-600">
                  <p className="font-semibold text-sky-900">PSYC 1 Reading</p>
                  <p className="text-on-surface-variant text-[11px]">11:59 PM</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
