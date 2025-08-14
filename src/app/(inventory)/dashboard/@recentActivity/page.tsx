"use client";
import React, { useEffect, useState } from 'react'
import Logs from './logs';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';

interface HistoryItem {
  id: number;
  description: string;
  type: string;
  date: string;
}

const RecentActivity = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [visibleItems, setVisibleItems] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch('/api/action-history');
        const data = await response.json();
        setHistory(data);
      } catch (error) {
        console.error("Failed to fetch recent activity:", String(error));
      } finally {
        setLoading(false);
      }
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

  if (loading) {
    return (
      <Card className='p-6 container space-y-6 mx-auto'>
        <div className="space-y-3">
          <h2 className="font-medium text-sm">Recent Activity</h2>
          <Skeleton className='h-[50px] w-full rounded-xl' />
          <Skeleton className='h-[50px] w-full rounded-xl' />
          <Skeleton className='h-[50px] w-full rounded-xl' />
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card className='p-6 container mx-auto min-h-[50%]'>
        <h2 className="font-medium text-sm">Recent Activity</h2>
        {Object.entries(groupedHistory).slice(0, visibleItems).map(([date, items]) => (
          <div key={date} className="space-y-3">
            {items.map((item) => (
              <Logs key={item.id} data={item} />
            ))}
          </div>
        ))}
        {visibleItems < Object.keys(groupedHistory).length && (
          <button onClick={loadMore} className="w-full text-center py-3 text-primary text-sm">Load More</button>
        )}
      </Card>

    </>
  )
}

export default RecentActivity