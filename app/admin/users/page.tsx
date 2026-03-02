"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Modal from "@/components/Modal";

interface User {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "PETUGAS" | "PEMINJAM";
}

export default function UsersPage() {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "PEMINJAM",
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
      fetchUsers();
    }
  }, [session, sessionStatus, router]);

  const fetchUsers = async () => {
    const res = await fetch("/api/users");
    const data = await res.json();
    setUsers(data);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editing ? "PUT" : "POST";
    const url = editing ? `/api/users/${editing.id}` : "/api/users";

    await fetch(url, {
      method,
      body: JSON.stringify(formData),
      headers: { "Content-Type": "application/json" },
    });

    setModalOpen(false);
    setEditing(null);
    setFormData({ name: "", email: "", password: "", role: "PEMINJAM" });
    fetchUsers();
  };

  const handleDelete = async (id: string) => {
    setDialog({
      isOpen: true,
      title: "Hapus Pengguna",
      message: "Apakah Anda yakin ingin menghapus pengguna ini?",
      type: "confirm",
      onConfirm: async () => {
        const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
        if (res.ok) {
          fetchUsers();
        } else {
          const err = await res.json();
          setDialog({
            isOpen: true,
            title: "Kesalahan",
            message: err.error || "Gagal menghapus pengguna",
            type: "alert",
          });
        }
      },
    });
  };

  return (
    <div className="font-sans text-black">
      <header className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-4xl font-black uppercase tracking-tighter">Pengguna</h1>
          <p className="text-zinc-500 mt-1 font-medium italic">Kelola akun pengguna dan hak akses</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setFormData({ name: "", email: "", password: "", role: "PEMINJAM" });
            setModalOpen(true);
          }}
          className="bg-black text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-zinc-800 transition-all active:scale-95"
        >
          Tambah Pengguna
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
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">Pengguna</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">Peran</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-zinc-400 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-zinc-50/50 transition-all">
                  <td className="px-6 py-5">
                    <p className="font-bold text-sm">{user.name}</p>
                    <p className="text-zinc-400 text-xs mt-0.5">{user.email}</p>
                  </td>
                  <td className="px-6 py-5 font-bold text-xs uppercase tracking-wider">
                    <span className={`px-3 py-1 rounded-full border ${
                      user.role === 'ADMIN' ? 'border-black bg-black text-white' : 
                      user.role === 'PETUGAS' ? 'border-zinc-200 bg-zinc-50' : 'border-zinc-100 text-zinc-400'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right space-x-4">
                    <button
                      onClick={() => {
                        setEditing(user);
                        setFormData({
                          name: user.name,
                          email: user.email,
                          password: "",
                          role: user.role,
                        });
                        setModalOpen(true);
                      }}
                      className="text-black font-bold text-[10px] uppercase tracking-wider hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(user.id)}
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
              {editing ? "Edit Pengguna" : "Pengguna Baru"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Nama Lengkap</label>
                <input
                  required
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. John Doe"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Email</label>
                  <input
                    required
                    type="email"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@mail.com"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Peran</label>
                  <select
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all appearance-none"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                  >
                    <option value="ADMIN">ADMIN</option>
                    <option value="PETUGAS">PETUGAS</option>
                    <option value="PEMINJAM">PEMINJAM</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">
                  {editing ? "Kata Sandi Baru (kosongkan jika tidak ingin diubah)" : "Kata Sandi"}
                </label>
                <input
                  required={!editing}
                  type="password"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-sm font-medium focus:outline-none focus:border-black transition-all"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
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
                  {editing ? "Perbarui Pengguna" : "Buat Pengguna"}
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
