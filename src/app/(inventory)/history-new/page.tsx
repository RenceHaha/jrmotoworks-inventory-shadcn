"use client"

import { useEffect, useState } from "react";
import NewActivityLog from "@/components/custom/activity-log-new";
import PageTitle from "@/components/compiled-components/page-title";

interface VariantDetails {
  variant_id: number;
  supplier_id: number;
  supplier_name: string;
  selling_price: number;
  unit_price: number;
  stock_log_id: number | null;
}

interface ActivityRecord {
  action: string;
  product_id: number;
  product_name: string;
  qty_per_box?: number;
  category?: string;
  model?: string;
  brand?: string;
  description?: string;
  other_terms?: string;
  variant_details?: VariantDetails;
  details?: string;
  timestamp: string;
}

interface Activity {
  id: number;
  record: ActivityRecord;
  date: string;
}

export default function HistoryPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchActivities() {
      try {
        const res = await fetch('/api/activity-history');
        const data = await res.json();
        setActivities(data);
      } catch (error) {
        console.error("Failed to fetch activities:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchActivities();
  }, []);

  return (
    <div className="p-4 md:p-8">
      <PageTitle>Activity History</PageTitle>
      <div className="mt-6">
        {loading ? (
          <p>Loading...</p>
        ) : (
          activities.map((activity) => (
            <NewActivityLog key={activity.id} data={{
              id: activity.id,
              description: activity.record.details || `Action: ${activity.record.action}`,
              type: activity.record.action,
              date: activity.date,
              record: activity.record
            }} />
          ))
        )}
      </div>
    </div>
  );
}