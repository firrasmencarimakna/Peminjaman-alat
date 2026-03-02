"use client";

import { useState, useEffect } from "react";
import Modal from "@/components/Modal";

interface Loan {
  id: string;
  user: { name: string };
  equipment: { name: string };
  loanDate: string;
  expectedReturn: string;
  status: string;
}

export default function PetugasApprovalsPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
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
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    const res = await fetch("/api/loans");
    const data = await res.json();
    setLoans(data.filter((l: any) => l.status === "PENDING" || l.status === "APPROVED"));
    setLoading(false);
  };

  const handleAction = async (id: string, action: "APPROVE" | "REJECT") => {
    setDialog({
      isOpen: true,
      title: "Konfirmasi",
      message: `Apakah Anda yakin ingin ${action === "APPROVE" ? "menyetujui" : "menolak"} peminjaman ini?`,
      type: "confirm",
      onConfirm: async () => {
        const res = await fetch(`/api/loans/${id}`, {
          method: "PUT",
          body: JSON.stringify({ action }),
          headers: { "Content-Type": "application/json" },
        });
        
        if (res.ok) {
          fetchLoans();
        } else {
          const err = await res.json();
          setDialog({
            isOpen: true,
            title: "Kesalahan",
            message: err.error || "Gagal memproses permintaan",
            type: "alert",
          });
        }
      },
    });
  };

  return (
    <div className="font-sans text-black">
      <header className="mb-12">
        <h1 className="text-4xl font-black uppercase tracking-tighter">Persetujuan</h1>
        <p className="text-zinc-500 mt-1 font-medium italic">Tinjau dan proses permohonan peminjaman</p>
      </header>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-zinc-100 border-t-black rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="border border-zinc-200 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-zinc-50 border-b border-zinc-200">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">Peminjam</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">Peralatan</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">Status</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loans.map((loan) => (
                <tr key={loan.id}>
                  <td className="px-6 py-5 font-bold text-sm">{loan.user.name}</td>
                  <td className="px-6 py-5 font-bold text-sm">{loan.equipment.name}</td>
                  <td className="px-6 py-5">
                    <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 border rounded-full ${
                      loan.status === 'PENDING' ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-blue-50 text-blue-600 border-blue-100'
                    }`}>
                      {loan.status}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right space-x-3">
                    {loan.status === "PENDING" ? (
                      <>
                        <button
                          onClick={() => handleAction(loan.id, "REJECT")}
                          className="text-red-500 font-bold text-[10px] uppercase tracking-wider hover:underline"
                        >
                          Tolak
                        </button>
                        <button
                          onClick={() => handleAction(loan.id, "APPROVE")}
                          className="bg-black text-white px-4 py-2 rounded-lg font-black text-[10px] uppercase tracking-widest hover:bg-zinc-800 transition-all"
                        >
                          Setujui
                        </button>
                      </>
                    ) : (
                       <span className="text-zinc-300 italic text-[10px] font-bold uppercase tracking-widest">Berjalan</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
