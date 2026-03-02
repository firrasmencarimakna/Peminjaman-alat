import Sidebar from "@/components/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex bg-white min-h-screen">
      <Sidebar />
      <main className="flex-1 p-10 font-sans overflow-auto print:p-0 print:overflow-visible">
        <div className="max-w-6xl mx-auto print:max-w-none print:w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
