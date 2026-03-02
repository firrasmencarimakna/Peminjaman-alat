"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Modal from "@/components/Modal";

interface Category {
  id: string;
  name: string;
  description: string | null;
  _count?: {
    equipment: number;
  };
}

export default function CategoriesPage() {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [formData, setFormData] = useState({ name: "", description: "" });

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
      fetchCategories();
    }
  }, [session, sessionStatus, router]);

  const fetchCategories = async () => {
    const res = await fetch("/api/categories");
    const data = await res.json();
    setCategories(data);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editing ? "PUT" : "POST";
    const url = editing ? `/api/categories/${editing.id}` : "/api/categories";

    await fetch(url, {
      method,
      body: JSON.stringify(formData),
      headers: { "Content-Type": "application/json" },
    });

    setModalOpen(false);
    setEditing(null);
    setFormData({ name: "", description: "" });
    fetchCategories();
  };

  const handleDelete = async (id: string) => {
    setDialog({
      isOpen: true,
      title: "Hapus Kategori",
      message: "Apakah Anda yakin ingin menghapus kategori ini?",
      type: "confirm",
      onConfirm: async () => {
        await fetch(`/api/categories/${id}`, { method: "DELETE" });
        fetchCategories();
      },
    });
  };

  return (
    <div className="font-sans text-black">
      <header className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter">Kategori</h1>
          <p className="text-zinc-500 mt-1 font-medium italic">Kelola kategori peralatan</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setFormData({ name: "", description: "" });
            setModalOpen(true);
          }}
          className="bg-black text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-zinc-800 transition-all active:scale-95"
        >
          Tambah Kategori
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
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">Nama</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">Deskripsi</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400 text-center">Peralatan</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-zinc-50/50 transition-all">
                  <td className="px-6 py-5 font-bold text-sm">{cat.name}</td>
                  <td className="px-6 py-5 text-zinc-500 text-sm max-w-xs truncate">{cat.description || "-"}</td>
                  <td className="px-6 py-5 text-center">
                    <span className="bg-zinc-100 px-3 py-1 rounded-full text-[10px] font-black">{cat._count?.equipment || 0}</span>
                  </td>
                  <td className="px-6 py-5 text-right space-x-4">
                    <button
                      onClick={() => {
                        setEditing(cat);
                        setFormData({ name: cat.name, description: cat.description || "" });
                        setModalOpen(true);
                      }}
                      className="text-black font-bold text-[10px] uppercase tracking-wider hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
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
            <h2 className="text-xl font-black uppercase tracking-tighter mb-8">
              {editing ? "Edit Kategori" : "Kategori Baru"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Nama Kategori</label>
                <input
                  required
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Elektronik"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Deskripsi</label>
                <textarea
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all min-h-[100px]"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Deskripsi singkat kategori..."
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
