"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Modal from "@/components/Modal";

interface Category {
  id: string;
  name: string;
}

interface Equipment {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  stock: number;
  status: "AVAILABLE" | "BORROWED" | "DAMAGED" | "LOST";
  categoryId: string;
  category: Category;
}

export default function EquipmentPage() {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const [items, setItems] = useState<Equipment[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Equipment | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    stock: 1,
    status: "AVAILABLE",
    categoryId: "",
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
    const [resItems, resCats] = await Promise.all([
      fetch("/api/equipment"),
      fetch("/api/categories"),
    ]);
    const dataItems = await resItems.json();
    const dataCats = await resCats.json();
    setItems(dataItems);
    setCategories(dataCats);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editing ? "PUT" : "POST";
    const url = editing ? `/api/equipment/${editing.id}` : "/api/equipment";

    await fetch(url, {
      method,
      body: JSON.stringify(formData),
      headers: { "Content-Type": "application/json" },
    });

    setModalOpen(false);
    setEditing(null);
    setFormData({ name: "", description: "", stock: 1, status: "AVAILABLE", categoryId: "" });
    fetchData();
  };

  const handleDelete = async (id: string) => {
    setDialog({
      isOpen: true,
      title: "Hapus Alat",
      message: "Apakah Anda yakin ingin menghapus alat ini?",
      type: "confirm",
      onConfirm: async () => {
        await fetch(`/api/equipment/${id}`, { method: "DELETE" });
        fetchData();
      },
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "AVAILABLE": return "text-green-600 bg-green-50";
      case "BORROWED": return "text-blue-600 bg-blue-50";
      case "DAMAGED": return "text-red-600 bg-red-50";
      case "LOST": return "text-zinc-600 bg-zinc-50";
      default: return "text-zinc-400";
    }
  };

  return (
    <div className="font-sans text-black">
      <header className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter">Peralatan</h1>
          <p className="text-zinc-500 mt-1 font-medium italic">Kelola persediaan alat</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setFormData({ name: "", description: "", stock: 1, status: "AVAILABLE", categoryId: categories[0]?.id || "" });
            setModalOpen(true);
          }}
          className="bg-black text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-zinc-800 transition-all active:scale-95"
        >
          Tambah Alat
        </button>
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
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">Barang</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">Kategori</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">Stok</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">Status</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-zinc-50/50 transition-all">
                  <td className="px-6 py-5">
                    <p className="font-bold text-sm">{item.name}</p>
                    <p className="text-zinc-400 text-xs mt-0.5 truncate max-w-[200px]">{item.description || "Tidak ada deskripsi"}</p>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-xs font-bold px-3 py-1 border border-zinc-200 rounded-full">{item.category.name}</span>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-xs font-bold text-zinc-500">{item.stock}</span>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full ${getStatusColor(item.status)}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right space-x-4">
                    <button
                      onClick={() => {
                        setEditing(item);
                        setFormData({
                          name: item.name,
                          description: item.description || "",
                          stock: item.stock ?? 1,
                          status: item.status,
                          categoryId: item.categoryId,
                        });
                        setModalOpen(true);
                      }}
                      className="text-black font-bold text-[10px] uppercase tracking-wider hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-red-500 font-bold text-[10px] uppercase tracking-wider hover:underline"
                    >
                      Hapus
                    </button>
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
            <h2 className="text-xl font-black uppercase tracking-tighter mb-8 tracking-tighter">
              {editing ? "Edit Alat" : "Alat Baru"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Nama Barang</label>
                <input
                  required
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Proyektor BenQ"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Stok (Jumlah)</label>
                <input
                  type="number"
                  required
                  min="1"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                  placeholder="Misal: 10"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Kategori</label>
                  <select
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all appearance-none"
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  >
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Status Awal</label>
                  <select
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all appearance-none"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  >
                    <option value="AVAILABLE">Available</option>
                    <option value="BORROWED">Borrowed</option>
                    <option value="DAMAGED">Damaged</option>
                    <option value="LOST">Lost</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Deskripsi</label>
                <textarea
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all min-h-[80px]"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Keterangan kondisi atau spesifikasi..."
                />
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
                  {editing ? "Simpan Perubahan" : "Buat"}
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
