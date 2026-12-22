"use client";

import React from "react";

interface SpecialCharBarProps {
  label: string;
  chars: string[];
  onInsert: (char: string) => void;
}

export function SpecialCharBar({
  label,
  chars,
  onInsert,
}: SpecialCharBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-indigo-100 bg-indigo-50/70 p-2">
      <span className="mr-1 text-xs font-medium text-indigo-800">
        {label}:
      </span>
      {chars.map((char) => (
        <button
          key={char}
          type="button"
          onMouseDown={(e) => {
            // Keep focus inside the active textarea/input
            e.preventDefault();
            onInsert(char);
          }}
          className="min-w-[30px] rounded-lg border border-indigo-200 bg-white px-2 py-1 text-sm font-semibold text-slate-800 shadow-xs transition hover:border-indigo-400 hover:bg-indigo-100 active:scale-95"
        >
          {char}
        </button>
      ))}
    </div>
  );
}
