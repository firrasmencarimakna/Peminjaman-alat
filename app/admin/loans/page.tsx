"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Modal from "@/components/Modal";

interface User {
  id: string;
  name: string;
  email: string;
}

interface Equipment {
  id: string;
  name: string;
  stock: number;
}

interface Loan {
  id: string;
  userId: string;
  equipmentId: string;
  user: User;
  equipment: Equipment;
  loanDate: string;
  expectedReturn: string;
  returnDate: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "RETURNED" | "OVERDUE";
  quantity: number;
}

export default function AdminLoansPage() {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"LOAN" | "RETURN">("LOAN");
  const [editing, setEditing] = useState<Loan | null>(null);
  const [formData, setFormData] = useState({
    userId: "",
    equipmentId: "",
    loanDate: new Date().toISOString().split('T')[0],
    expectedReturn: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    returnDate: new Date().toISOString().split('T')[0],
    status: "PENDING" as any,
    quantity: 1,
  });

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
    if (sessionStatus === "unauthenticated") {
      router.push("/login");
    } else if (sessionStatus === "authenticated" && session?.user?.role !== "ADMIN") {
      router.push("/dashboard");
    } else if (sessionStatus === "authenticated") {
      fetchData();
    }
  }, [session, sessionStatus, router]);

  const fetchData = async () => {
    const [resLoans, resUsers, resEquip] = await Promise.all([
      fetch("/api/loans"),
      fetch("/api/users"),
      fetch("/api/equipment"),
    ]);
    const dataLoans = await resLoans.json();
    const dataUsers = await resUsers.json();
    const dataEquip = await resEquip.json();
    setLoans(dataLoans);
    setUsers(dataUsers);
    setEquipment(dataEquip);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editing ? "PUT" : "POST";
    const url = editing ? `/api/loans/${editing.id}` : "/api/loans";

    const res = await fetch(url, {
      method,
      body: JSON.stringify({
        ...formData,
        // Ensure expectedReturn is set to returnDate if not provided/needed for RETURN mode
        expectedReturn: modalMode === "RETURN" && !formData.expectedReturn ? formData.returnDate : formData.expectedReturn
      }),
      headers: { "Content-Type": "application/json" },
    });

    if (res.ok) {
      setModalOpen(false);
      setEditing(null);
      fetchData();
    } else {
      const err = await res.json();
      setDialog({
        isOpen: true,
        title: "Kesalahan",
        message: err.error || "Terjadi kesalahan",
        type: "alert",
      });
    }
  };

  const handleAction = async (id: string, action: "APPROVE" | "REJECT" | "RETURN") => {
    let msg = action === "APPROVE" ? "Setujui" : action === "REJECT" ? "Tolak" : "Kembalikan barang";
    setDialog({
      isOpen: true,
      title: "Konfirmasi",
      message: `Apakah Anda yakin ingin ${msg.toLowerCase()} peminjaman ini?`,
      type: "confirm",
      onConfirm: async () => {
        await fetch(`/api/loans/${id}`, {
          method: "PUT",
          body: JSON.stringify({ action }),
          headers: { "Content-Type": "application/json" },
        });
        fetchData();
      },
    });
  };

  const handleDelete = async (id: string) => {
    setDialog({
      isOpen: true,
      title: "Hapus Data",
      message: "Apakah Anda yakin ingin menghapus data peminjaman ini?",
      type: "confirm",
      onConfirm: async () => {
        await fetch(`/api/loans/${id}`, { method: "DELETE" });
        fetchData();
      },
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "PENDING": return "bg-orange-50 text-orange-600 border-orange-100";
      case "APPROVED": return "bg-blue-50 text-blue-600 border-blue-100";
      case "REJECTED": return "bg-red-50 text-red-600 border-red-100";
      case "RETURNED": return "bg-green-50 text-green-600 border-green-100";
      case "OVERDUE": return "bg-red-50 text-red-600 border-red-100 animate-pulse";
      default: return "bg-zinc-100 text-zinc-400";
    }
  };

  return (
    <div className="font-sans text-black">
      <header className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter">Manajemen Peminjaman</h1>
          <p className="text-zinc-500 mt-1 font-medium italic">Kelola persetujuan dan data peminjaman alat</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => {
              setEditing(null);
              setModalMode("LOAN");
              setFormData({
                userId: users[0]?.id || "",
                equipmentId: equipment.find(e => e.stock > 0)?.id || "",
                loanDate: new Date().toISOString().split('T')[0],
                expectedReturn: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                returnDate: new Date().toISOString().split('T')[0],
                status: "APPROVED",
                quantity: 1,
              });
              setModalOpen(true);
            }}
            className="bg-black text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-zinc-800 transition-all active:scale-95"
          >
            Tambah Peminjaman
          </button>
          <button
            onClick={() => {
              setEditing(null);
              setModalMode("RETURN");
              setFormData({
                userId: users[0]?.id || "",
                equipmentId: equipment.find(e => e.stock > 0)?.id || "",
                loanDate: new Date().toISOString().split('T')[0],
                expectedReturn: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                returnDate: new Date().toISOString().split('T')[0],
                status: "RETURNED",
                quantity: 1,
              });
              setModalOpen(true);
            }}
            className="bg-white text-black border-2 border-black px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-zinc-50 transition-all active:scale-95"
          >
            Tambah Pengembalian
          </button>
          <button
            onClick={async () => {
              setLoading(true);
              const res = await fetch("/api/loans/check-overdue", { method: "POST" });
              const data = await res.json();
              setDialog({
                isOpen: true,
                title: "Scan Selesai",
                message: data.message || "Status berhasil diperbarui",
                type: "alert",
              });
              fetchData();
            }}
            className="group relative bg-zinc-100 text-zinc-600 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-black hover:text-white transition-all active:scale-95 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            {/* Cek Keterlambatan */}
          </button>
        </div>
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
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400 text-center">Qty</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">Tanggal</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">Status</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">Denda</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loans.map((loan) => (
                <tr key={loan.id} className="hover:bg-zinc-50/50 transition-all">
                  <td className="px-6 py-5">
                    <p className="font-bold text-sm">{loan.user.name}</p>
                    <p className="text-zinc-400 text-xs mt-0.5">{loan.user.email}</p>
                  </td>
                  <td className="px-6 py-5 font-bold text-sm">{loan.equipment.name}</td>
                  <td className="px-6 py-5 text-center">
                    <span className="text-sm font-black bg-zinc-100 px-3 py-1 rounded-lg">{(loan as any).quantity || 1}</span>
                  </td>
                  <td className="px-6 py-5">
                    <p className="text-xs font-bold">{new Date(loan.loanDate).toLocaleDateString()}</p>
                    <p className="text-zinc-400 text-[10px] uppercase font-black tracking-widest mt-0.5">Exp: {new Date(loan.expectedReturn).toLocaleDateString()}</p>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 border rounded-full ${getStatusStyle(loan.status)}`}>
                      {loan.status}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    {(() => {
                      const fine = (loan as any).fine;
                      if (fine > 0) {
                        return (
                          <span className="text-sm font-black text-red-600">
                            Rp {fine.toLocaleString()}
                          </span>
                        );
                      }
                      
                      if (loan.status === "OVERDUE") {
                        const now = new Date();
                        const expected = new Date(loan.expectedReturn);
                        if (now > expected) {
                          const diffTime = Math.abs(now.getTime() - expected.getTime());
                          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                          const estimatedFine = diffDays * 5000;
                          return (
                            <div className="flex flex-col">
                              <span className="text-sm font-black text-red-600">
                                Rp {estimatedFine.toLocaleString()}
                              </span>
                              <span className="text-[8px] uppercase font-black tracking-tighter text-zinc-400 italic">Estimasi</span>
                            </div>
                          );
                        }
                      }
                      
                      return <span className="text-zinc-400 text-xs">-</span>;
                    })()}
                  </td>
                  <td className="px-6 py-5 text-right space-x-3">
                    <div className="flex justify-end items-center gap-3">
                      {loan.status === "PENDING" && (
                        <>
                          <button
                            onClick={() => handleAction(loan.id, "REJECT")}
                            className="text-red-500 font-bold text-[10px] uppercase tracking-wider hover:underline"
                          >
                            Tolak
                          </button>
                          <button
                            onClick={() => handleAction(loan.id, "APPROVE")}
                            className="text-black font-extrabold text-[10px] uppercase tracking-wider px-3 py-1.5 bg-white border border-black rounded-lg hover:bg-black hover:text-white transition-all"
                          >
                            Setujui
                          </button>
                        </>
                      )}
                      {loan.status === "APPROVED" && (
                        <button
                          onClick={() => handleAction(loan.id, "RETURN")}
                          className="text-green-600 font-extrabold text-[10px] uppercase tracking-wider px-3 py-1.5 bg-green-50 border border-green-200 rounded-lg hover:bg-green-600 hover:text-white transition-all"
                        >
                          Kembalikan
                        </button>
                      )}
                      
                      <div className="h-4 w-px bg-zinc-200 mx-1"></div>
                      
                      <button
                        onClick={() => {
                          setEditing(loan);
                          setModalMode("LOAN");
                          setFormData({
                            userId: loan.userId,
                            equipmentId: loan.equipmentId,
                            loanDate: loan.loanDate ? new Date(loan.loanDate).toISOString().split('T')[0] : "",
                            expectedReturn: loan.expectedReturn ? new Date(loan.expectedReturn).toISOString().split('T')[0] : "",
                            returnDate: loan.returnDate ? new Date(loan.returnDate).toISOString().split('T')[0] : "",
                            status: loan.status,
                            quantity: (loan as any).quantity || 1,
                          });
                          setModalOpen(true);
                        }}
                        className="text-zinc-400 hover:text-black transition-colors"
                        title="Edit"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                      </button>
                      
                      <button
                        onClick={() => handleDelete(loan.id)}
                        className="text-zinc-300 hover:text-red-500 transition-colors"
                        title="Hapus"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full rounded-2xl p-10 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h2 className="text-xl font-black uppercase tracking-tighter mb-8">
              {editing ? "Edit Data" : modalMode === "LOAN" ? "Tambah Peminjaman Baru" : "Catat Pengembalian Baru"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Peminjam</label>
                <select
                  required
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all appearance-none"
                  value={formData.userId}
                  onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                >
                  <option value="" disabled>Pilih User</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Peralatan</label>
                <select
                  required
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all appearance-none"
                  value={formData.equipmentId}
                  onChange={(e) => setFormData({ ...formData, equipmentId: e.target.value })}
                >
                  <option value="" disabled>Pilih Alat</option>
                  {equipment.map(e => (
                    <option key={e.id} value={e.id} disabled={e.stock < 1 && formData.equipmentId !== e.id}>
                      {e.name} (Stok: {e.stock})
                    </option>
                  ))}
                </select>
              </div>

              {modalMode === "LOAN" ? (
                <>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Tanggal Pinjam</label>
                    <input
                      type="date"
                      required
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all"
                      value={formData.loanDate}
                      onChange={(e) => setFormData({ ...formData, loanDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Estimasi Kembali</label>
                    <input
                      type="date"
                      required
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all"
                      value={formData.expectedReturn}
                      onChange={(e) => setFormData({ ...formData, expectedReturn: e.target.value })}
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Tanggal Kembali</label>
                  <input
                    type="date"
                    required
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all"
                    value={formData.returnDate}
                    onChange={(e) => setFormData({ ...formData, returnDate: e.target.value })}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Jumlah</label>
                  <input
                    type="number"
                    required
                    min="1"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                  />
                </div>
                {(editing || modalMode === "LOAN") && (
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Status</label>
                    <select
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all appearance-none"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    >
                      <option value="PENDING">Pending</option>
                      <option value="APPROVED">Approved</option>
                      {editing && (
                        <>
                          <option value="REJECTED">Rejected</option>
                          <option value="RETURNED">Returned</option>
                          <option value="OVERDUE">Overdue</option>
                        </>
                      )}
                    </select>
                  </div>
                )}
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 px-4 py-3 border border-zinc-200 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-zinc-50 transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-black text-white rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-zinc-800 transition-all"
                >
                  {editing ? "Simpan Perubahan" : modalMode === "LOAN" ? "Buat Peminjaman" : "Simpan Pengembalian"}
                </button>
              </div>
            </form>
          </div>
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
