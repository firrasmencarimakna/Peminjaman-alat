"use client";

import { useState, useEffect } from "react";

interface Equipment {
  id: string;
  name: string;
  description: string | null;
  stock: number;
  status: string;
  category: { name: string };
}

export default function PetugasEquipmentPage() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    const res = await fetch("/api/equipment");
    const data = await res.json();
    setItems(data);
    setLoading(false);
  };

  return (
    <div className="font-sans text-black">
      <header className="mb-12">
        <h1 className="text-4xl font-black uppercase tracking-tighter">Daftar Peralatan</h1>
        <p className="text-zinc-500 mt-1 font-medium italic">Lihat persediaan alat yang dikelola</p>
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
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="px-6 py-5">
                    <p className="font-bold text-sm">{item.name}</p>
                    <p className="text-zinc-400 text-xs truncate max-w-xs">{item.description}</p>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-xs font-bold">{item.category.name}</span>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-xs font-bold text-zinc-500">{item.stock}</span>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full ${
                      item.status === 'AVAILABLE' ? 'text-green-600 bg-green-50' : 'text-zinc-400 bg-zinc-50'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
