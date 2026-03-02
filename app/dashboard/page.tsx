"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role) {
      const role = session.user.role;
      if (role === "ADMIN") router.push("/admin/users");
      else if (role === "PETUGAS") router.push("/petugas/approvals");
      else router.push("/peminjam/alat");
    }
  }, [session, status, router]);

  return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-zinc-100 border-t-black rounded-full animate-spin"></div>
    </div>
  );
}
