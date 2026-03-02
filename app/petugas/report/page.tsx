"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface Loan {
  id: string;
  user: { name: string };
  equipment: { name: string };
  loanDate: string;
  expectedReturn: string;
  returnDate: string | null;
  status: string;
}

export default function PetugasReportsPage() {
  const { data: session } = useSession();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    const res = await fetch("/api/loans");
    const data = await res.json();
    setLoans(data);
    setLoading(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const stats = {
    total: loans.length,
    pending: loans.filter(l => l.status === 'PENDING').length,
    active: loans.filter(l => l.status === 'APPROVED').length,
    returned: loans.filter(l => l.status === 'RETURNED').length,
  };

  return (
    <div className="font-sans text-black max-w-5xl mx-auto">
      <header className="flex justify-between items-end mb-12 print:hidden">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter">Laporan</h1>
          <p className="text-zinc-500 mt-1 font-medium italic">Ringkasan data dan laporan peminjaman</p>
        </div>
        <button
          onClick={handlePrint}
          className="bg-black text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-zinc-800 transition-all active:scale-95 flex items-center gap-3"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
          Cetak Laporan
        </button>
      </header>

      {/* Stats for Print */}
      <div className="hidden print:block mb-10 border-b-2 border-black pb-4">
         <h1 className="text-3xl font-black uppercase tracking-tighter">Laporan Peminjaman Alat</h1>
         <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mt-1">Studi Kasus Peminjaman Alat &bull; {new Date().toLocaleDateString()}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 print:hidden gap-6 mb-12">
        {[
          { label: "Total Peminjaman", value: stats.total },
          { label: "Menunggu Persetujuan", value: stats.pending },
          { label: "Peminjaman Aktif", value: stats.active },
          { label: "Barang Dikembalikan", value: stats.returned },
        ].map((s, i) => (
          <div key={i} className="border border-zinc-200 p-6 rounded-2xl bg-white text-center">
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">{s.label}</p>
            <p className="text-2xl font-black text-black">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="border border-zinc-200 print:border-black rounded-2xl print:rounded-none print:shadow-none print:overflow-visible overflow-hidden shadow-sm">
        <table className="w-full text-left print:border-collapse">
          <thead className="bg-zinc-50 print:bg-transparent border-b border-zinc-200 print:border-black">
            <tr>
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400 print:text-black print:border-b print:border-black">Peminjam</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400 print:text-black print:border-b print:border-black">Peralatan</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400 print:text-black print:border-b print:border-black">Tanggal</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400 print:text-black print:border-b print:border-black">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 print:divide-black">
            {loans.map((loan) => (
              <tr key={loan.id} className="print:border-b print:border-black">
                <td className="px-6 py-4 print:py-2">
                  <p className="font-bold text-sm">{loan.user.name}</p>
                </td>
                <td className="px-6 py-4 print:py-2 text-sm font-medium">{loan.equipment.name}</td>
                <td className="px-6 py-4 print:py-2 text-xs font-bold text-zinc-500 print:text-black">{new Date(loan.loanDate).toLocaleDateString()}</td>
                <td className="px-6 py-4 print:py-2">
                  <span className="text-[10px] font-black uppercase tracking-wider">{loan.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="hidden print:block mt-20 text-right">
          <p className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-10">Tanda Tangan Petugas</p>
          <div className="w-48 h-px bg-black ml-auto mt-20"></div>
          <p className="text-xs font-black uppercase mt-2">{session?.user?.name || "Petugas"}</p>
      </div>
    </div>
  );
}
