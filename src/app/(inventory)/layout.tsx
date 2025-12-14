"use client";

import { AppSidebar } from "@/components/app-sidebar"
import {
  Breadcrumb
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { DynamicBreadcrumbs } from "@/components/compiled-components/dynamic-breadcrumbs";
import { Toaster } from 'sonner'
import { NotificationBell } from "@/components/notification-bell"
import { useState, useEffect } from "react"

export default function InventoryLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [userRole, setUserRole] = useState<string>("");

  useEffect(() => {
    // Fetch user role for notification bell
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          setUserRole(data.user?.role || "");
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
      }
    };
    fetchUser();
  }, []);

  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 justify-between">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <Breadcrumb>
              <DynamicBreadcrumbs />
            </Breadcrumb>
          </div>
          <div className="flex items-center gap-2 px-4">
            <NotificationBell userRole={userRole} />
          </div>
        </header>
        <div className="@container/main flex flex-1 flex-col gap-4 p-4 px-8 pt-0">
          {children}
        </div>
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  );
}
