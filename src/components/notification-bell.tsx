"use client";

import { useState, useEffect, useCallback } from "react";
import { Bell, CheckCheck, Clock, User, ShoppingCart, DollarSign, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

interface CartItem {
    product: string;
    qty: number;
    price: number;
    subtotal: number;
}

interface ActivityRecord {
    action: string;
    items?: CartItem[];
    total_amount?: number;
    item_count?: number;
    product_name?: string;
    quantity_added?: number;
    quantity_removed?: number;
    actor_id?: number;
    actor_name?: string;
    [key: string]: unknown;
}

interface Notification {
    id: number;
    type: string;
    is_read: number;
    created_at: string;
    activity_id: number;
    record: string | ActivityRecord;
}

interface NotificationBellProps {
    userRole?: string;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "PHP",
    }).format(amount);
};

// Action config similar to activity-log
const actionConfig: { [key: string]: { icon: React.ElementType; color: string; bgColor: string; borderColor: string; gradientFrom: string; gradientTo: string; label: string } } = {
    checkout: { icon: ShoppingCart, color: 'text-green-600', bgColor: 'bg-green-50', borderColor: 'border-green-200', gradientFrom: 'from-green-50', gradientTo: 'to-green-100/50', label: 'Checkout' },
    sale: { icon: ShoppingCart, color: 'text-green-600', bgColor: 'bg-green-50', borderColor: 'border-green-200', gradientFrom: 'from-green-50', gradientTo: 'to-green-100/50', label: 'Sale' },
    default: { icon: Package, color: 'text-gray-600', bgColor: 'bg-gray-100', borderColor: 'border-gray-300', gradientFrom: 'from-gray-50', gradientTo: 'to-gray-100/50', label: 'Activity' },
};

export function NotificationBell({ userRole }: NotificationBellProps) {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [filter, setFilter] = useState<"all" | "unread">("all");
    const [isOpen, setIsOpen] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);

    const fetchNotifications = useCallback(async () => {
        try {
            const res = await fetch(`/api/notifications?filter=${filter}`);
            if (res.ok) {
                const data = await res.json();
                setNotifications(data.notifications || []);
                setUnreadCount(data.unreadCount || 0);
            }
        } catch (error) {
            console.error("Failed to fetch notifications:", error);
        }
    }, [filter]);

    useEffect(() => {
        if (userRole === "manager") {
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 30000);
            return () => clearInterval(interval);
        }
    }, [userRole, fetchNotifications]);

    const markAsRead = async (notificationId?: number) => {
        try {
            await fetch("/api/notifications", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(notificationId ? { notificationId } : { markAll: true }),
            });
            fetchNotifications();
        } catch (error) {
            console.error("Failed to mark as read:", error);
        }
    };

    const handleNotificationClick = (notification: Notification) => {
        if (!notification.is_read) {
            markAsRead(notification.id);
        }
        setSelectedNotification(notification);
    };

    const parseRecord = (notification: Notification): ActivityRecord | null => {
        if (!notification.record) return null;
        if (typeof notification.record === 'string') {
            try {
                return JSON.parse(notification.record);
            } catch {
                return null;
            }
        }
        return notification.record;
    };

    const getTitle = (record: ActivityRecord): string => {
        if (record.action === 'checkout' && record.item_count) {
            return `Checkout: ${record.item_count} item${record.item_count > 1 ? 's' : ''}`;
        }
        return record.product_name || 'Activity';
    };

    const getSubtitle = (record: ActivityRecord): string | null => {
        if (record.action === 'checkout' && record.items && record.items.length > 0) {
            const firstItem = record.items[0];
            if (record.items.length === 1) {
                return `${firstItem.qty}x ${firstItem.product}`;
            }
            return `${firstItem.qty}x ${firstItem.product} + ${record.items.length - 1} more`;
        }
        return null;
    };

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const getInitials = (name: string) => {
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
    };

    if (userRole !== "manager") {
        return null;
    }

    return (
        <>
            <Popover open={isOpen} onOpenChange={setIsOpen}>
                <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative">
                        <Bell className="h-5 w-5" />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-[10px] font-medium text-white flex items-center justify-center">
                                {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                        )}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-96 p-0" align="end">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b">
                        <h3 className="font-semibold text-lg">Notifications</h3>
                        <Tabs value={filter} onValueChange={(v) => setFilter(v as "all" | "unread")}>
                            <TabsList className="h-8">
                                <TabsTrigger value="all" className="text-xs px-3 h-6">All</TabsTrigger>
                                <TabsTrigger value="unread" className="text-xs px-3 h-6">Unread</TabsTrigger>
                            </TabsList>
                        </Tabs>
                    </div>

                    {/* Notification List */}
                    <div className="max-h-[400px] overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="p-8 text-center text-muted-foreground">
                                <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                <p className="text-sm">No notifications yet</p>
                            </div>
                        ) : (
                            notifications.map((notification) => {
                                const record = parseRecord(notification);
                                const action = record?.action || notification.type;
                                const config = actionConfig[action] || actionConfig.default;
                                const Icon = config.icon;
                                const title = record ? getTitle(record) : 'Notification';
                                const subtitle = record ? getSubtitle(record) : null;

                                return (
                                    <div
                                        key={notification.id}
                                        className={cn(
                                            "flex gap-3 p-4 border-b hover:bg-muted/50 cursor-pointer transition-colors",
                                            !notification.is_read && "bg-blue-50/50 dark:bg-blue-950/20"
                                        )}
                                        onClick={() => handleNotificationClick(notification)}
                                    >
                                        {/* Icon */}
                                        <div className={`${config.bgColor} rounded-xl p-2.5 h-10 w-10 shrink-0 flex items-center justify-center ${config.borderColor} border`}>
                                            <Icon size={16} className={config.color} strokeWidth={2} />
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 justify-between">
                                                <p className="text-sm font-semibold truncate">{title}</p>
                                                <div className="flex items-center gap-2">
                                                    <Badge
                                                        variant="secondary"
                                                        className={`${config.bgColor} ${config.color} text-[10px] font-semibold px-2 py-0.5 h-5 shrink-0 border ${config.borderColor}`}
                                                    >
                                                        {config.label}
                                                    </Badge>
                                                    {!notification.is_read && (
                                                        <span className="h-2 w-2 rounded-full bg-green-500 shrink-0" />
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 mt-1">
                                                {record?.actor_name && (
                                                    <span className="text-xs text-muted-foreground">
                                                        by {record.actor_name}
                                                    </span>
                                                )}
                                            </div>
                                            {subtitle && (
                                                <p className="text-xs text-muted-foreground mt-0.5 truncate">{subtitle}</p>
                                            )}

                                            {record?.total_amount && (
                                                <div className="flex items-center gap-2 mt-1 justify-between">
                                                    <p className="text-sm font-bold text-green-600">
                                                        {formatCurrency(record.total_amount)}
                                                    </p>
                                                    <span className="text-xs text-muted-foreground flex items-center w-fit">
                                                        <Clock className="h-4 w-4 mr-2" />
                                                        {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Footer */}
                    {notifications.length > 0 && unreadCount > 0 && (
                        <div className="p-2 border-t">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="w-full text-xs"
                                onClick={() => markAsRead()}
                            >
                                <CheckCheck className="h-4 w-4 mr-2" />
                                Mark all as read
                            </Button>
                        </div>
                    )}
                </PopoverContent>
            </Popover>

            {/* Full Notification Dialog - Activity Log Content Style */}
            <Dialog open={!!selectedNotification} onOpenChange={(open) => !open && setSelectedNotification(null)}>
                <DialogContent className="p-0 overflow-hidden">
                    {(() => {
                        const record = selectedNotification ? parseRecord(selectedNotification) : null;
                        const action = record?.action || selectedNotification?.type || 'default';
                        const config = actionConfig[action] || actionConfig.default;
                        const dateObj = selectedNotification ? new Date(selectedNotification.created_at) : new Date();
                        const time = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
                        const fullDate = dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

                        return (
                            <div className={`px-4 pb-4 pt-4 bg-gradient-to-b ${config.gradientFrom} to-white`}>
                                {/* Hidden dialog header for accessibility */}
                                <DialogHeader className="sr-only">
                                    <DialogTitle>Notification Details</DialogTitle>
                                    <DialogDescription>Activity notification details</DialogDescription>
                                </DialogHeader>

                                {/* Details Grid */}
                                <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                                    {/* Total Amount */}
                                    {record?.total_amount && (
                                        <div className="flex items-center gap-2.5 py-2">
                                            <div className="flex items-center justify-center w-7 h-7 rounded-md bg-white/80 shadow-sm">
                                                <DollarSign size={14} className="text-gray-500" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">Total Amount</p>
                                                <p className="text-sm font-bold text-green-600">{formatCurrency(record.total_amount)}</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Performed By */}
                                    {record?.actor_name && (
                                        <div className="flex items-center gap-2.5 py-2">
                                            <div className="flex items-center justify-center w-7 h-7 rounded-md bg-white/80 shadow-sm">
                                                <User size={14} className="text-gray-500" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">Performed By</p>
                                                <p className="text-sm font-medium text-gray-900">{record.actor_name}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Cart Items for checkout action */}
                                {record?.items && record.items.length > 0 && (
                                    <div className="mt-3 pt-3 border-t border-gray-100">
                                        <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium mb-2">Items Purchased</p>
                                        <div className="space-y-2">
                                            {record.items.map((item, index) => (
                                                <div key={index} className="flex items-center justify-between bg-white/60 rounded-lg px-3 py-2">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs font-semibold text-gray-500 bg-gray-100 rounded px-1.5 py-0.5">
                                                            {item.qty}x
                                                        </span>
                                                        <span className="text-sm font-medium text-gray-700">{item.product}</span>
                                                    </div>
                                                    <span className="text-sm font-medium text-green-600">
                                                        {formatCurrency(item.subtotal)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                        {record.total_amount && (
                                            <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-200">
                                                <span className="text-sm font-semibold text-gray-600">Total</span>
                                                <span className="text-base font-bold text-green-600">{formatCurrency(record.total_amount)}</span>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Full date and time at bottom */}
                                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-mono mt-3 flex items-center gap-2">
                                    <span><Clock size={12} /></span>{fullDate} | {time}
                                </p>
                            </div>
                        );
                    })()}
                </DialogContent>
            </Dialog>
        </>
    );
}
