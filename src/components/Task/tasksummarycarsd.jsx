import React from 'react';

export const TaskSummaryCards = ({ taskCounts }) => {
  return (
    <div className="mb-6 overflow-x-auto">
      <div className="flex gap-4 min-w-max px-1">
        <div className="min-w-[220px] bg-white p-4 rounded-lg shadow shrink-0">
          <h3 className="text-lg font-semibold text-teal-500">Completed Tasks</h3>
          <p className="text-2xl font-bold text-teal-500">{taskCounts.completed}</p>
        </div>

        <div className="min-w-[220px] bg-white p-4 rounded-lg shadow shrink-0">
          <h3 className="text-lg font-semibold text-teal-500">In Progress Tasks</h3>
          <p className="text-2xl font-bold text-teal-500">{taskCounts.inProgress}</p>
        </div>

        <div className="min-w-[220px] bg-white p-4 rounded-lg shadow- shrink-0">
          <h3 className="text-lg font-semibold text-teal-500">Blocked Tasks</h3>
          <p className="text-2xl font-bold text-teal-500">{taskCounts.blocked}</p>
        </div>

        <div className="min-w-[220px] bg-white p-4 rounded-lg shadow shrink-0">
          <h3 className="text-lg font-semibold text-teal-500">Overdue Tasks</h3>
          <p className="text-2xl font-bold text-teal-500">{taskCounts.overdue}</p>
        </div>
      </div>
    </div>
  );
};
