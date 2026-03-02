"use client";

import React from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  onConfirm?: () => void;
  confirmText?: string;
  cancelText?: string;
  type?: "alert" | "confirm";
}

export default function Modal({
  isOpen,
  onClose,
  title,
  message,
  onConfirm,
  confirmText = "OK",
  cancelText = "Batal",
  type = "alert",
}: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white max-w-sm w-full rounded-2xl p-8 shadow-2xl animate-in zoom-in duration-200">
        <h3 className="text-lg font-black uppercase tracking-tighter mb-2">{title}</h3>
        <p className="text-sm text-zinc-500 font-medium leading-relaxed mb-8">{message}</p>
        
        <div className="flex gap-3">
          {type === "confirm" && (
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-zinc-200 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-zinc-50 transition-all active:scale-95"
            >
              {cancelText}
            </button>
          )}
          <button
            onClick={() => {
              if (onConfirm) onConfirm();
              onClose();
            }}
            className="flex-1 px-4 py-3 bg-black text-white rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-zinc-800 transition-all active:scale-95"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
