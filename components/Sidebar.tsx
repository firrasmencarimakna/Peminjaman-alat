"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

const navItems = {
  ADMIN: [
    { name: "Pengguna", href: "/admin/users", icon: "Users" },
    { name: "Peralatan", href: "/admin/equipment", icon: "Tool" },
    { name: "Kategori", href: "/admin/categories", icon: "Grid" },
    { name: "Peminjaman", href: "/admin/loans", icon: "ClipboardList" },
    { name: "Log Aktivitas", href: "/admin/logs", icon: "History" },
  ],
  PETUGAS: [
    { name: "Peralatan", href: "/petugas/equipment", icon: "Tool" },
    { name: "Persetujuan", href: "/petugas/approvals", icon: "CheckCircle" },
    { name: "Pengembalian", href: "/petugas/returns", icon: "RotateCcw" },
    { name: "Laporan", href: "/petugas/report", icon: "FileText" },
  ],
  PEMINJAM: [
    { name: "Cari Alat", href: "/peminjam/alat", icon: "Search" },
    { name: "Status Peminjaman", href: "/peminjam/status", icon: "Clock" },
  ],
};

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role as keyof typeof navItems || "PEMINJAM";

  const items = navItems[role] || [];

  return (
    <div className="w-64 border-r border-zinc-200 h-screen sticky top-0 bg-white flex flex-col font-sans print:hidden">
      <div className="p-8">
        <h1 className="text-xl font-black uppercase tracking-tighter">ALAT.IN</h1>
        <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-[0.2em] mt-1">Management System</p>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {items.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-all ${
                isActive
                  ? "bg-black text-white"
                  : "text-zinc-500 hover:text-black hover:bg-zinc-50"
              }`}
            >
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-zinc-100">
        <div className="mb-4">
          <p className="text-[10px] uppercase font-black text-zinc-400 tracking-widest px-4">Akun</p>
          <div className="px-4 py-2 mt-2 bg-zinc-50 rounded-lg">
             <p className="text-xs font-bold truncate">{session?.user?.name}</p>
             <p className="text-[10px] text-zinc-500 font-medium capitalize">{role.toLowerCase()}</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full text-left px-4 py-3 text-red-500 text-sm font-bold hover:bg-red-50 rounded-lg transition-all"
        >
          Keluar
        </button>
      </div>
    </div>
  );
}
