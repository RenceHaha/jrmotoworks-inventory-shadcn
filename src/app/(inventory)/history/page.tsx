"use client";

import React, { useEffect, useState } from 'react'
import PageTitle from '@/components/compiled-components/page-title'
import ActivityLog from '@/components/custom/activity-log'
import { DatePicker } from '@/components/ui/date-picker'
import Loader from '@/app/(inventory)/loading';
import { Suspense } from 'react';

interface HistoryItem {
  id: number;
  description: string;
  type: string;
  date: string;
}

const History = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [visibleItems, setVisibleItems] = useState(5);

  useEffect(() => {
    const fetchHistory = async () => {
      const response = await fetch('/api/action-history');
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
        <PageTitle>Activity Log</PageTitle>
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
        </Suspense>
      </div>
    </>
  )
}

export default History