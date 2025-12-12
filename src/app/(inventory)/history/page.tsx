"use client";

import React, { useEffect, useState } from 'react'
import PageTitle from '@/components/compiled-components/page-title'
import ActivityLog from '@/components/custom/activity-log'
import { DatePicker } from '@/components/ui/date-picker'
import Loader from '@/app/(inventory)/loading';
import { Suspense } from 'react';

interface ActivityRecord {
  action: string;
  product_id?: number;
  product_name?: string;
  variant_id?: number;
  quantity_added?: number;
  quantity_removed?: number;
  quantity_sold?: number;
  selling_price?: number;
  unit_price?: number;
  total_amount?: number;
  supplier?: string;
  changes_summary?: string;
  old_values?: Record<string, unknown>;
  new_values?: Record<string, unknown>;
  variant_details?: Record<string, unknown>;
  [key: string]: string | number | Record<string, unknown> | undefined;
}

interface HistoryItem {
  id: number;
  record: ActivityRecord;
  date: string;
}

const History = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [visibleItems, setVisibleItems] = useState(5);

  useEffect(() => {
    const fetchHistory = async () => {
      const response = await fetch('/api/activity-history');
      const data: HistoryItem[] = await response.json();
      setHistory(data);
    };

    fetchHistory();
  }, []);

  const loadMore = () => {
    setVisibleItems(prev => prev + 5);
  };

  const groupedHistory = history.reduce((acc, item) => {
    const date = new Date(item.date).toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(item);
    return acc;
  }, {} as Record<string, HistoryItem[]>);

  return (
    <>
      <div className="flex gap-4 items-center justify-between w-full max-w-screen">
        <PageTitle>Activity History</PageTitle>
        <div className="flex flex-wrap gap-2">
          <DatePicker />
        </div>
      </div>
      <div className="container w-full space-y-6 mx-auto mt-3">
        <Suspense fallback={<Loader />}>
          {Object.entries(groupedHistory).slice(0, visibleItems).map(([date, items]) => (
            <div key={date} className="space-y-3">
              <h2 className="font-medium text-sm">{date}</h2>
              {items.map((item) => (
                <ActivityLog key={item.id} data={item} />
              ))}
            </div>
          ))}
          {visibleItems < Object.keys(groupedHistory).length && (
            <button onClick={loadMore} className="w-full text-center py-3 text-primary text-sm">Load More</button>
          )}
          {history.length === 0 && (
            <div className="text-center text-gray-500 py-8">
              <p className="text-sm">No activity recorded yet.</p>
            </div>
          )}
        </Suspense>
      </div>
    </>
  )
}

export default History