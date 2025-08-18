import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function DashboardLayout({
  children,
  salesReports,
  purchasesReports,
}: Readonly<{
  children: React.ReactNode
  salesReports: React.ReactNode
  purchasesReports: React.ReactNode
}>) {
  return (
    <>
        <Tabs defaultValue='stockOverview' className="w-full">
            <TabsList>
              <TabsTrigger value="stockOverview">Stock Overview</TabsTrigger>
              <TabsTrigger value="salesReports">Sales</TabsTrigger>
              <TabsTrigger value="purchasesReports">Purchases</TabsTrigger>
            </TabsList>
            <TabsContent value="stockOverview">
              {children}
            </TabsContent>
            <TabsContent value="salesReports">
              {salesReports}
            </TabsContent>
            <TabsContent value="purchasesReports">
              {purchasesReports}
            </TabsContent>
        </Tabs>
    </>
  );
}
