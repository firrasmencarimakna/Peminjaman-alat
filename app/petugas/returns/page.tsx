"use client";

import { useState, useEffect } from "react";

interface Loan {
  id: string;
  user: { name: string };
  equipment: { name: string };
  expectedReturn: string;
  status: string;
}

export default function PetugasReturnsPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    const res = await fetch("/api/loans");
    const data = await res.json();
    setLoans(data.filter((l: any) => l.status === "APPROVED" || l.status === "RETURNED"));
    setLoading(false);
  };

  return (
    <div className="font-sans text-black">
      <header className="mb-12">
        <h1 className="text-4xl font-black uppercase tracking-tighter">Pantau Pengembalian</h1>
        <p className="text-zinc-500 mt-1 font-medium italic">Pantau alat yang sedang dipinjam dan yang sudah dikembalikan</p>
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
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">Batas Waktu</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loans.map((loan) => {
                const isOverdue = new Date(loan.expectedReturn) < new Date() && loan.status !== "RETURNED";
                return (
                  <tr key={loan.id} className={isOverdue ? "bg-red-50/30" : ""}>
                    <td className="px-6 py-5 font-bold text-sm">{loan.user.name}</td>
                    <td className="px-6 py-5 font-bold text-sm">{loan.equipment.name}</td>
                    <td className="px-6 py-5 text-xs font-bold">{new Date(loan.expectedReturn).toLocaleDateString()}</td>
                    <td className="px-6 py-5">
                      {loan.status === "RETURNED" ? (
                        <span className="text-[10px] font-black uppercase tracking-widest text-green-600 bg-green-50 px-3 py-1 rounded-full">Dikembalikan</span>
                      ) : isOverdue ? (
                        <span className="text-[10px] font-black uppercase tracking-widest bg-red-100 text-red-600 px-3 py-1 rounded-full animate-pulse">Terlambat</span>
                      ) : (
                        <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 px-3 py-1 rounded-full">Dipinjam</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {loans.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center text-zinc-400 font-bold uppercase tracking-widest text-[10px]">
                    Semua alat telah dikembalikan
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
