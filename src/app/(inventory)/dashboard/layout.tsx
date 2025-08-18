import PageTitle from "@/components/compiled-components/page-title";
import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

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
                <Tabs className="w-full" defaultValue="lowStock">
                  <TabsList>
                    <TabsTrigger value="lowStock">Low Stock</TabsTrigger>
                    <TabsTrigger value="outOfStock">Out Of Stock</TabsTrigger>
                  </TabsList>
                  <TabsContent value="lowStock">
                    {lowStock}
                  </TabsContent>
                  <TabsContent value="outOfStock">
                    {outOfStock}
                  </TabsContent>
                </Tabs>
            </div>
        </div>
    </>
  );
}
