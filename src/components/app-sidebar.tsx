"use client"

import * as React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import {
  Command,
  Send,
  LayoutDashboard,
  Users2,
  ClipboardList,
  BookOpen,
  History,
  Package,
  ShoppingCart,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

interface SessionUser {
  userId: number;
  username: string;
  email: string | null;
  role: string;
  profileImage: string | null;
}

// Navigation items for managers (full access)
const managerNavItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
    isActive: true,
  },
  {
    title: "Products",
    url: "/products",
    icon: Package,
  },
  {
    title: "Point of Sale",
    url: "/pos",
    icon: ShoppingCart,
  },
  {
    title: "Suppliers",
    url: "/supplier",
    icon: Users2,
  },
  {
    title: "Reports",
    url: "/reports",
    icon: ClipboardList,
  },
  {
    title: "Activity History",
    url: "/history",
    icon: History,
  },
]

// Navigation items for staff (POS only)
const staffNavItems = [
  {
    title: "Point of Sale",
    url: "/pos",
    icon: ShoppingCart,
    isActive: true,
  },
]

const navSecondary = [
  {
    title: "User Guide",
    url: "#",
    icon: BookOpen,
  },
  {
    title: "Feedback",
    url: "#",
    icon: Send,
  },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch("/api/auth/me")
        if (response.ok) {
          const data = await response.json()
          setUser(data.user)
        }
      } catch (error) {
        console.error("Failed to fetch user:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchUser()
  }, [])

  // Determine nav items based on role
  const navItems = user?.role === "staff" ? staffNavItems : managerNavItems

  // User data for NavUser component
  const userData = {
    name: user?.username || "User",
    email: user?.email || "",
    avatar: user?.profileImage || "",
    role: user?.role || "",
  }

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href={user?.role === "staff" ? "/pos" : "/dashboard"}>
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <Command className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">JR Motoworks</span>
                  <span className="truncate text-xs capitalize">
                    {isLoading ? "Loading..." : user?.role || "Guest"}
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navItems} />
        <NavSecondary items={navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
    </Sidebar>
  )
}
