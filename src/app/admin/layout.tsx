"use client";

import React, { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminMobileNav } from "@/components/admin/AdminMobileNav";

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
          salonName={tenantName}
        />

        <main className="flex-1 pt-16 pb-20 md:pb-8 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <AdminMobileNav />
    </div>
  );
}

