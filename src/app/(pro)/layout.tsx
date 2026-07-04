import { AppSidebar } from "@/components/app/AppSidebar";

export default function ProLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-50/30">
      <AppSidebar variant="pro" />
      <div className="flex flex-1 flex-col lg:ml-0">{children}</div>
    </div>
  );
}
