"use client";

import { useState, useEffect } from "react";
import Modal from "@/components/Modal";

interface Equipment {
  id: string;
  name: string;
  description: string | null;
  stock: number;
  status: "AVAILABLE" | "BORROWED" | "DAMAGED" | "LOST";
  category: { name: string };
}

export default function BrowseAlatPage() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState<Equipment | null>(null);
  const [expectedReturn, setExpectedReturn] = useState("");
  const [quantity, setQuantity] = useState(1);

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
    fetchItems();
  }, []);

  const fetchItems = async () => {
    const res = await fetch("/api/equipment");
    const data = await res.json();
    setItems(data);
    setLoading(false);
  };

  const handleBorrow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;

    try {
      const res = await fetch("/api/loans", {
        method: "POST",
        body: JSON.stringify({
          equipmentId: selected.id,
          expectedReturn,
          quantity: Number(quantity),
        }),
        headers: { "Content-Type": "application/json" },
      });

      const result = await res.json();

      if (!res.ok) {
        setDialog({
          isOpen: true,
          title: "Gagal",
          message: result.error || "Gagal mengajukan peminjaman.",
          type: "alert",
        });
        return;
      }

      setModalOpen(false);
      setSelected(null);
      setExpectedReturn("");
      
      setDialog({
        isOpen: true,
        title: "Berhasil",
        message: "Permohonan peminjaman berhasil diajukan!",
        type: "alert",
      });
      
      fetchItems();
    } catch (error) {
      console.error("Error borrowing:", error);
      setDialog({
        isOpen: true,
        title: "Kesalahan",
        message: "Terjadi kesalahan jaringan atau server.",
        type: "alert",
      });
    }
  };

  return (
    <div className="font-sans text-black">
      <header className="mb-12">
        <h1 className="text-4xl font-black uppercase tracking-tighter">Cari Alat</h1>
        <p className="text-zinc-500 mt-1 font-medium italic">Temukan dan pinjam peralatan yang tersedia</p>
      </header>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-zinc-100 border-t-black rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map((item) => (
            <div key={item.id} className="border border-zinc-200 rounded-2xl p-8 bg-white hover:border-black transition-all group flex flex-col h-full">
              <div className="flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-2 items-center">
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">{item.category.name}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest bg-zinc-100 text-zinc-500 px-2 py-0.5 rounded">Stok: {item.stock}</span>
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full ${
                    item.stock > 0 && item.status === 'AVAILABLE' ? 'text-green-600 bg-green-50' : 'text-zinc-400 bg-zinc-50'
                  }`}>
                    {item.stock > 0 && item.status === 'AVAILABLE' ? 'TERSEDIA' : 
                     item.stock === 0 && item.status === 'BORROWED' ? 'DIPINJAM' : 
                     item.status}
                  </span>
                </div>
                <h3 className="text-xl font-bold mb-2 group-hover:underline underline-offset-4">{item.name}</h3>
                <p className="text-zinc-400 text-sm font-medium line-clamp-3">{item.description || "Tidak ada deskripsi."}</p>
              </div>

              <div className="mt-8">
                <button
                  disabled={item.status !== 'AVAILABLE' || item.stock < 1}
                  onClick={() => {
                    setSelected(item);
                    setModalOpen(true);
                  }}
                  className={`w-full py-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
                    item.status === 'AVAILABLE' && item.stock > 0
                    ? "bg-black text-white hover:bg-zinc-800 active:scale-95" 
                    : "bg-zinc-100 text-zinc-300 cursor-not-allowed"
                  }`}
                >
                  {item.status === 'AVAILABLE' && item.stock > 0 ? "Pinjam Sekarang" : "Tidak Tersedia"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && selected && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full rounded-2xl p-10 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h2 className="text-xl font-black uppercase tracking-tighter mb-2">Ajukan Peminjaman</h2>
            <p className="text-sm font-bold text-zinc-400 mb-8">{selected.name}</p>
            
            <form onSubmit={handleBorrow} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Jumlah Pinjam</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max={selected.stock}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                  />
                  <p className="text-[10px] text-zinc-400 mt-1">Stok tersedia: {selected.stock}</p>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Tanggal Kembali (Est.)</label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all"
                    value={expectedReturn}
                    onChange={(e) => setExpectedReturn(e.target.value)}
                  />
                </div>
              </div>
              <p className="text-[10px] text-zinc-400 font-medium italic">
                * Permohonan Anda akan ditinjau oleh petugas sebelum disetujui.
              </p>
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    setSelected(null);
                  }}
                  className="flex-1 px-4 py-3 border border-zinc-200 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-zinc-50 transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-black text-white rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-zinc-800 transition-all"
                >
                  Ajukan Sekarang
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
