"use client";

import { useState, useEffect } from "react";
import Modal from "@/components/Modal";

interface Log {
  id: string;
  user: { name: string; role: string };
  action: string;
  details: string | null;
  timestamp: string;
}

export default function LogsPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: "alert" | "confirm";
    onConfirm?: () => void;
  }>({
    isOpen: false,
    title: "",
    message: "",
    type: "alert",
  });

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    const res = await fetch("/api/logs");
    const data = await res.json();
    setLogs(data);
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/logs?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setLogs(logs.filter((l) => l.id !== id));
      } else {
        const result = await res.json();
        setDialog({
          isOpen: true,
          title: "Gagal",
          message: result.error || "Gagal menghapus log.",
          type: "alert",
        });
      }
    } catch (error) {
      console.error("Error deleting log:", error);
    }
  };

  const handleClearAll = async () => {
    try {
      const res = await fetch("/api/logs", { method: "DELETE" });
      if (res.ok) {
        setLogs([]);
      } else {
        const result = await res.json();
        setDialog({
          isOpen: true,
          title: "Gagal",
          message: result.error || "Gagal menghapus log.",
          type: "alert",
        });
      }
    } catch (error) {
      console.error("Error clearing logs:", error);
    }
  };

  return (
    <div className="font-sans text-black">
      <header className="mb-12 flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter">Log Aktivitas</h1>
          <p className="text-zinc-500 mt-1 font-medium italic">Rekam jejak aktivitas sistem</p>
        </div>
        {logs.length > 0 && (
          <button
            onClick={() => setDialog({
              isOpen: true,
              title: "Hapus Semua Log?",
              message: "Apakah Anda yakin ingin menghapus seluruh log aktivitas? Tindakan ini tidak dapat dibatalkan.",
              type: "confirm",
              onConfirm: handleClearAll,
            })}
            className="px-6 py-3 bg-zinc-100 text-zinc-500 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-black hover:text-white transition-all active:scale-95"
          >
            Hapus Semua Log
          </button>
        )}
      </header>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-zinc-100 border-t-black rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="space-y-4">
          {logs.map((log) => (
            <div key={log.id} className="border border-zinc-100 p-6 rounded-2xl bg-white hover:border-zinc-300 transition-all flex justify-between items-start gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-[10px] font-black uppercase tracking-widest bg-zinc-100 px-2 py-0.5 rounded text-zinc-500">
                    {log.user.role}
                  </span>
                  <span className="text-xs font-bold">{log.user.name}</span>
                </div>
                <p className="text-sm font-black uppercase tracking-tight text-black">{log.action.replace(/_/g, " ")}</p>
                <p className="text-xs text-zinc-400 mt-1 font-medium italic">{log.details}</p>
              </div>
              <div className="text-right flex flex-col justify-between h-full min-h-[60px]">
                <div>
                  <p className="text-[10px] font-black text-zinc-300 uppercase tracking-widest leading-none">
                    {new Date(log.timestamp).toLocaleDateString()}
                  </p>
                  <p className="text-[10px] font-black text-zinc-300 uppercase tracking-widest mt-1 leading-none">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <button
                  onClick={() => setDialog({
                    isOpen: true,
                    title: "Hapus Log?",
                    message: "Yakin ingin menghapus log ini?",
                    type: "confirm",
                    onConfirm: () => handleDelete(log.id),
                  })}
                  className="text-[10px] font-black text-zinc-300 hover:text-red-500 uppercase tracking-widest transition-all text-right mt-4 flex items-center justify-end gap-1 group/btn"
                >
                  <span className="opacity-0 group-hover/btn:opacity-100 transition-opacity">Hapus</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={dialog.isOpen}
        title={dialog.title}
        message={dialog.message}
        type={dialog.type}
        onConfirm={dialog.onConfirm}
        onClose={() => setDialog({ ...dialog, isOpen: false })}
      />
    </div>
  );
}
