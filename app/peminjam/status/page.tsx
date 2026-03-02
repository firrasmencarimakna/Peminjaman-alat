"use client";

import { useState, useEffect } from "react";
import Modal from "@/components/Modal";

interface Loan {
  id: string;
  equipment: { name: string };
  loanDate: string;
  expectedReturn: string;
  returnDate: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED" | "RETURNED" | "OVERDUE";
  fine: number;
  quantity: number;
}

export default function LoanStatusPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  // Function to calculate estimated fine for UI only
  const getEstimatedFine = (loan: Loan) => {
    if (loan.status !== "OVERDUE" || loan.returnDate) return loan.fine || 0;
    
    const now = new Date();
    const expected = new Date(loan.expectedReturn);
    if (now > expected) {
      const diffTime = Math.abs(now.getTime() - expected.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays * 5000;
    }
    return 0;
  };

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
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    const res = await fetch("/api/loans");
    const data = await res.json();
    setLoans(data);
    setLoading(false);
  };

  const handleReturn = async (id: string) => {
    setDialog({
      isOpen: true,
      title: "Konfirmasi Pengembalian",
      message: "Apakah Anda yakin ingin mengembalikan alat ini sekarang?",
      type: "confirm",
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/loans/${id}`, {
            method: "PUT",
            body: JSON.stringify({ action: "RETURN" }),
            headers: { "Content-Type": "application/json" },
          });
          
          const result = await res.json();
          
          if (res.ok) {
            fetchLoans();
            setDialog({
              isOpen: true,
              title: "Berhasil",
              message: "Alat berhasil dikembalikan!",
              type: "alert",
            });
          } else {
            setDialog({
              isOpen: true,
              title: "Gagal",
              message: result.error || "Gagal mengembalikan alat.",
              type: "alert",
            });
          }
        } catch (error) {
          console.error("Error returning:", error);
          setDialog({
            isOpen: true,
            title: "Kesalahan",
            message: "Terjadi kesalahan jaringan atau server.",
            type: "alert",
          });
        }
      },
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "PENDING": return "bg-orange-50 text-orange-600 border-orange-100";
      case "APPROVED": return "bg-blue-50 text-blue-600 border-blue-100";
      case "REJECTED": return "bg-red-50 text-red-600 border-red-100";
      case "RETURNED": return "bg-green-50 text-green-600 border-green-100";
      case "OVERDUE": return "bg-zinc-900 text-white border-black";
      default: return "bg-zinc-100 text-zinc-400";
    }
  };

  return (
    <div className="font-sans text-black">
      <header className="mb-12">
        <h1 className="text-4xl font-black uppercase tracking-tighter">Status Peminjaman</h1>
        <p className="text-zinc-500 mt-1 font-medium italic">Pantau status alat yang Anda pinjam</p>
      </header>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-zinc-100 border-t-black rounded-full animate-spin"></div>
        </div>
      ) : loans.length === 0 ? (
        <div className="py-20 text-center border-2 border-dashed border-zinc-100 rounded-3xl">
           <p className="text-zinc-400 font-bold uppercase tracking-widest text-[10px]">Belum ada riwayat peminjaman</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {loans.map((loan) => (
            <div key={loan.id} className="border border-zinc-200 rounded-2xl p-8 bg-white hover:border-black transition-all group flex flex-wrap justify-between items-center gap-8">
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-3">
                  <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 border rounded-full ${getStatusStyle(loan.status)}`}>
                    {loan.status === 'PENDING' ? 'MENUNGGU' : loan.status === 'APPROVED' ? 'DISETUJUI' : loan.status === 'REJECTED' ? 'DITOLAK' : loan.status === 'RETURNED' ? 'DIKEMBALIKAN' : loan.status === 'OVERDUE' ? 'TERLAMBAT' : loan.status}
                  </span>
                  <span className="text-zinc-300">|</span>
                  <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">ID: {loan.id.slice(-8)}</span>
                  <span className="text-zinc-300">|</span>
                  <span className="text-[10px] font-black uppercase tracking-widest bg-zinc-100 text-zinc-500 px-2 py-0.5 rounded">Qty: {loan.quantity || 1}</span>
                </div>
                <h3 className="text-2xl font-black uppercase tracking-tight mb-2">{loan.equipment.name}</h3>
                <div className="flex flex-wrap gap-x-8 gap-y-2 text-xs font-bold uppercase tracking-tight text-zinc-400">
                  <p>Pinjam: <span className="text-black">{new Date(loan.loanDate).toLocaleDateString()}</span></p>
                  <p>Estimasi Kembali: <span className="text-black">{new Date(loan.expectedReturn).toLocaleDateString()}</span></p>
                  {loan.returnDate && <p>Kembali: <span className="text-green-600">{new Date(loan.returnDate).toLocaleDateString()}</span></p>}
                </div>
              </div>

              <div className="flex flex-col items-end gap-4">
                {(loan.fine > 0 || loan.status === "OVERDUE") && (
                  <div className={`text-right ${loan.status === "OVERDUE" ? "animate-pulse" : ""}`}>
                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">
                      {loan.status === "OVERDUE" ? "Estimasi Denda" : "Total Denda"}
                    </p>
                    <p className={`text-xl font-black ${loan.status === "OVERDUE" ? "text-red-600" : "text-black"}`}>
                      Rp {getEstimatedFine(loan).toLocaleString()}
                    </p>
                  </div>
                )}
                <div className="flex gap-4">
                  {loan.status === "APPROVED" && (
                    <button
                      onClick={() => handleReturn(loan.id)}
                      className="bg-black text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-zinc-800 transition-all active:scale-95 shadow-lg shadow-zinc-200"
                    >
                      Kembalikan
                    </button>
                  )}
                </div>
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
