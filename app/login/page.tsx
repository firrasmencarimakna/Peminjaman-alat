"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Email atau password salah");
        setLoading(false);
      } else {
        // Fetch session to get role for redirect
        const sessionRes = await fetch("/api/auth/session");
        const session = await sessionRes.json();
        
        const role = session?.user?.role;
        if (role === "ADMIN") router.push("/admin/users");
        else if (role === "PETUGAS") router.push("/petugas/approvals");
        else router.push("/peminjam/alat");
        
        router.refresh();
      }
    } catch (err) {
      setError("Terjadi kesalahan sistem");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4 font-sans text-black">
      <div className="max-w-md w-full border border-zinc-200 p-10 rounded-2xl shadow-sm">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border-2 border-black mb-6">
            <svg
              className="w-6 h-6 text-black"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 00-2 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-black uppercase tracking-tighter">
            Peminjaman Alat
          </h1>
          <p className="text-zinc-500 text-sm mt-1 font-medium italic">
            Masuk untuk melanjutkan
          </p>
        </div>

        {error && (
          <div className="bg-zinc-100 border border-zinc-200 text-black px-4 py-3 rounded-lg mb-6 text-sm font-semibold flex items-center gap-3">
             {error}
          </div>
        ) }

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">
              Alamat Email
            </label>
            <input
              type="email"
              required
              className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-black placeholder-zinc-400 focus:outline-none focus:border-black transition-all font-medium"
              placeholder="admin@mail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">
              Kata Sandi
            </label>
            <input
              type="password"
              required
              className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-4 py-3 text-black placeholder-zinc-400 focus:outline-none focus:border-black transition-all font-medium"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white font-bold py-4 rounded-lg hover:bg-zinc-800 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center uppercase tracking-widest text-xs"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <div className="mt-8 text-center">
            <p className="text-zinc-400 text-xs font-medium uppercase tracking-tight">
                studi kasus peminjaman alat &copy; 2026
            </p>
        </div>
      </div>
    </div>
  );
}
