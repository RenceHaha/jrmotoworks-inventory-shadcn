import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../globals.css";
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

const inter = Inter({
  variable: "--font-inter-variable",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "J&R Motoworks",
  description: "A system made for J&R Motoworks",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} antialiased`}>
        <SidebarProvider>
          <AppSidebar variant="inset"/>
          <SidebarInset>
            <header className="flex h-16 shrink-0 items-center gap-2">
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
            </header>
            <div className="@container/main flex flex-1 flex-col gap-4 p-4 px-8 pt-0">
              {children}
            </div>
          </SidebarInset>
        </SidebarProvider>
        <Toaster />
      </body>
    </html>
  );
}
