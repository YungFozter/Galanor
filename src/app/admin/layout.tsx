"use client";

import React, { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminMobileNav } from "@/components/admin/AdminMobileNav";
import { NewAttentionModalProvider, openNewAttentionModal } from "@/components/admin/NewAttentionModalContext";
import { NewAttentionModal } from "@/components/admin/NewAttentionModal";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tenantName, setTenantName] = useState("Galanor Studio");

  useEffect(() => {
    async function loadTenant() {
      try {
        const res = await fetch("/api/settings");
        const data = await res.json();
        if (data?.tenant?.name) {
          setTenantName(data.tenant.name);
        }
      } catch {
        // Default
      }
    }
    loadTenant();
  }, []);

  return (
    <NewAttentionModalProvider>
      <div className="min-h-screen bg-[#131315] text-[#e5e1e4]">
        {/* Sidebar */}
        <AdminSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          salonName={tenantName}
        />

        {/* Main Content Area */}
        <div className="pl-0 md:pl-[240px] flex flex-col min-h-screen">
          <AdminHeader
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            onOpenNewAttention={() => openNewAttentionModal({ tab: "walkin" })}
            salonName={tenantName}
          />

          <main className="flex-1 pt-20 sm:pt-24 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] md:pb-10 px-4 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>

        {/* Mobile Bottom Navigation */}
        <AdminMobileNav />

        {/* Global In-Place New Attention / Appointment Modal */}
        <NewAttentionModal />
      </div>
    </NewAttentionModalProvider>
  );
}

