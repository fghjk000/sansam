'use client';

import React from 'react';

interface ModalProps {
  title: string;
  content: string;
  buttonLabel: string;
  onConfirm: () => void;
}

export default function Modal({ title, content, buttonLabel, onConfirm }: ModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(0,0,0,0.7)]">
      <div className="w-80 overflow-hidden rounded-lg border-b bg-white text-center">
        <div className="flex items-center justify-center gap-2 px-3 py-5">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 text-black"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
            <line x1="12" y1="8" x2="12" y2="13" stroke="currentColor" strokeWidth="2" />
            <circle cx="12" cy="16" r="1" fill="currentColor" />
          </svg>
          <h2 className="text-lg font-semibold text-black">{title}</h2>
        </div>
        <div className="px-3 py-5">
          <p className="mb-4 text-lg text-gray-700">{content}</p>
          <button
            onClick={onConfirm}
            className="mt-5 w-full rounded bg-black px-4 py-2 text-white hover:bg-gray-800"
          >
            {buttonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
