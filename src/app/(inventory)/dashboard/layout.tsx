import PageTitle from "@/components/compiled-components/page-title";
import React from "react";

export default function DashboardLayout({
  children,
  recentActivity,
  dashboardCards,
  lowStock,
  outOfStock
}: Readonly<{
  children: React.ReactNode;
  recentActivity: React.ReactNode
  dashboardCards: React.ReactNode
  lowStock: React.ReactNode
  outOfStock: React.ReactNode
}>) {
  return (
    <>
        <PageTitle>Overview</PageTitle>
        <div className="grid grid-cols-3 gap-6">
            <div className="col-span-3">
                {children}
            </div>
            <div className="col-span-2">
                {dashboardCards}
            </div>
            <div className="col-span row-span-9">
                {recentActivity}
            </div>
            <div className="col-span-2 row-start-3">
                {lowStock}
            </div>
            <div className="col-span-2 row-start-4">
                {outOfStock}
            </div>
        </div>
    </>
  );
}
