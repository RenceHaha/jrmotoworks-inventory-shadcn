"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, Moon, Sun, Bell, Shield, Send, MessageCircle, CheckCircle2, XCircle, HelpCircle, Search, Unlink } from "lucide-react";
import PageTitle from "@/components/compiled-components/page-title";
import { useTheme } from "@/components/theme-provider";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

interface Settings {
    theme: "light" | "dark" | "system";
    notifications: boolean;
    lowStockAlerts: boolean;
    lowStockThreshold: number;
}

interface TelegramSettings {
    telegram_chat_id: string;
    telegram_enabled: boolean;
    bot_token_configured: boolean;
    email?: string;
}

export default function SettingsPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isSavingTelegram, setIsSavingTelegram] = useState(false);
    const [isSendingTest, setIsSendingTest] = useState(false);
    const [isFindingChatId, setIsFindingChatId] = useState(false);
    const [isUnlinking, setIsUnlinking] = useState(false);
    const [showGuide, setShowGuide] = useState(false);
    const [userRole, setUserRole] = useState<string>("");
    const { setTheme: setGlobalTheme } = useTheme();
    const [settings, setSettings] = useState<Settings>({
        theme: "system",
        notifications: true,
        lowStockAlerts: true,
        lowStockThreshold: 10,
    });
    const [telegramSettings, setTelegramSettings] = useState<TelegramSettings>({
        telegram_chat_id: "",
        telegram_enabled: false,
        bot_token_configured: false,
    });

    useEffect(() => {
        // Load settings from localStorage
        const savedSettings = localStorage.getItem("appSettings");
        if (savedSettings) {
            const parsed = JSON.parse(savedSettings);
            setSettings(parsed);
        }

        // Fetch user role and Telegram settings
        const fetchData = async () => {
            try {
                const res = await fetch("/api/auth/me");
                if (res.ok) {
                    const data = await res.json();
                    setUserRole(data.user?.role || "");

                    // Fetch Telegram settings if manager
                    if (data.user?.role === "manager") {
                        const telegramRes = await fetch("/api/telegram");
                        if (telegramRes.ok) {
                            const telegramData = await telegramRes.json();
                            setTelegramSettings(telegramData);
                        }
                    }
                }
            } catch (error) {
                console.error("Failed to fetch data:", error);
            }
        };
        fetchData();

        setIsLoading(false);
    }, []);

    const handleSave = () => {
        setIsSaving(true);

        // Save to localStorage
        localStorage.setItem("appSettings", JSON.stringify(settings));

        // Apply theme using the provider
        setGlobalTheme(settings.theme);

        setTimeout(() => {
            setIsSaving(false);
            toast.success("Settings saved successfully");
        }, 500);
    };

    const handleSaveTelegram = async () => {
        setIsSavingTelegram(true);
        try {
            const res = await fetch("/api/telegram", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(telegramSettings),
            });

            if (res.ok) {
                toast.success("Telegram settings saved");
            } else {
                const data = await res.json();
                toast.error(data.error || "Failed to save settings");
            }
        } catch {
            toast.error("Failed to save Telegram settings");
        } finally {
            setIsSavingTelegram(false);
        }
    };

    const handleSendTestMessage = async () => {
        if (!telegramSettings.telegram_chat_id) {
            toast.error("Please enter your chat ID first");
            return;
        }
        if (!telegramSettings.bot_token_configured) {
            toast.error("TELEGRAM_BOT_TOKEN not configured in .env");
            return;
        }

        setIsSendingTest(true);
        try {
            const res = await fetch("/api/telegram", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    telegram_chat_id: telegramSettings.telegram_chat_id,
                }),
            });

            const data = await res.json();
            if (res.ok) {
                toast.success("Test message sent! Check your Telegram.");
            } else {
                toast.error(data.error || "Failed to send test message");
            }
        } catch {
            toast.error("Failed to send test message");
        } finally {
            setIsSendingTest(false);
        }
    };

    const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
        setSettings((prev) => ({ ...prev, [key]: value }));
    };

    const updateTelegramSetting = <K extends keyof TelegramSettings>(key: K, value: TelegramSettings[K]) => {
        setTelegramSettings((prev) => ({ ...prev, [key]: value }));
    };

    const handleFindChatId = async () => {
        if (!telegramSettings.bot_token_configured) {
            toast.error("Bot token not configured");
            return;
        }

        setIsFindingChatId(true);
        try {
            const res = await fetch("/api/telegram", { method: "PATCH" });
            const data = await res.json();

            if (res.ok && data.chat_id) {
                updateTelegramSetting("telegram_chat_id", data.chat_id);
                toast.success("Chat ID found and saved!");
            } else {
                toast.error(data.error || "Could not find your Chat ID");
            }
        } catch {
            toast.error("Failed to find Chat ID");
        } finally {
            setIsFindingChatId(false);
        }
    };

    const handleUnlink = async () => {
        if (!confirm("Are you sure you want to unlink your Telegram account? You will stop receiving notifications.")) {
            return;
        }

        setIsUnlinking(true);
        try {
            const res = await fetch("/api/telegram", { method: "DELETE" });
            if (res.ok) {
                setTelegramSettings(prev => ({
                    ...prev,
                    telegram_chat_id: "",
                    telegram_enabled: false,
                }));
                toast.success("Telegram unlinked successfully");
            } else {
                const data = await res.json();
                toast.error(data.error || "Failed to unlink");
            }
        } catch {
            toast.error("Failed to unlink Telegram");
        } finally {
            setIsUnlinking(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <>
            <PageTitle>Settings</PageTitle>

            <div className="grid gap-6 max-w-2xl">
                {/* Appearance */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Sun className="h-5 w-5 text-muted-foreground" />
                            <div>
                                <CardTitle>Appearance</CardTitle>
                                <CardDescription>
                                    Customize how the application looks
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <Label>Theme</Label>
                                <p className="text-sm text-muted-foreground">
                                    Select your preferred color scheme
                                </p>
                            </div>
                            <Select
                                value={settings.theme}
                                onValueChange={(value) => updateSetting("theme", value as Settings["theme"])}
                            >
                                <SelectTrigger className="w-32">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="light">
                                        <div className="flex items-center gap-2">
                                            <Sun className="h-4 w-4" />
                                            Light
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="dark">
                                        <div className="flex items-center gap-2">
                                            <Moon className="h-4 w-4" />
                                            Dark
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="system">System</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                {/* Notifications - Only for Managers */}
                {userRole === "manager" && (
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <Bell className="h-5 w-5 text-muted-foreground" />
                                <div>
                                    <CardTitle>Notifications</CardTitle>
                                    <CardDescription>
                                        Configure your notification preferences
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <Label>Push Notifications</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Get notified when staff perform actions
                                    </p>
                                </div>
                                <Switch
                                    checked={settings.notifications}
                                    onCheckedChange={(checked) => updateSetting("notifications", checked)}
                                />
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Telegram Notifications - Only for Managers */}
                {userRole === "manager" && (
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <MessageCircle className="h-5 w-5 text-muted-foreground" />
                                    <div>
                                        <CardTitle>Telegram Notifications</CardTitle>
                                        <CardDescription>
                                            Receive instant notifications via Telegram bot
                                        </CardDescription>
                                    </div>
                                </div>
                                <Dialog open={showGuide} onOpenChange={setShowGuide}>
                                    <DialogTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                            <HelpCircle className="h-4 w-4" />
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-md">
                                        <DialogHeader>
                                            <DialogTitle>How to Set Up Telegram Notifications</DialogTitle>
                                            <DialogDescription>
                                                Follow these simple steps to receive notifications
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="space-y-4 text-sm">
                                            <div className="flex gap-3">
                                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">1</span>
                                                <div>
                                                    <p className="font-medium">Open Telegram</p>
                                                    <p className="text-muted-foreground">Search for our bot: <code className="bg-muted px-1 rounded">@JRMotoworksBot</code></p>
                                                </div>
                                            </div>
                                            <div className="flex gap-3">
                                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">2</span>
                                                <div>
                                                    <p className="font-medium">Start a conversation</p>
                                                    <p className="text-muted-foreground">Click &quot;Start&quot; then send your email address: <code className="bg-muted px-1 rounded">{telegramSettings.email || "your@email.com"}</code></p>
                                                </div>
                                            </div>
                                            <div className="flex gap-3">
                                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">3</span>
                                                <div>
                                                    <p className="font-medium">Click &quot;Find My Chat ID&quot;</p>
                                                    <p className="text-muted-foreground">We&apos;ll automatically detect your Chat ID from the message</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-3">
                                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">4</span>
                                                <div>
                                                    <p className="font-medium">Enable & Save</p>
                                                    <p className="text-muted-foreground">Turn on the toggle and save your settings</p>
                                                </div>
                                            </div>
                                        </div>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <Label>Enable Telegram Notifications</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Send notifications through Telegram
                                    </p>
                                </div>
                                <Switch
                                    checked={telegramSettings.telegram_enabled}
                                    onCheckedChange={(checked) => updateTelegramSetting("telegram_enabled", checked)}
                                />
                            </div>

                            <div className="flex items-center gap-2 p-3 rounded-md bg-muted/50">
                                {telegramSettings.bot_token_configured ? (
                                    <>
                                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                                        <span className="text-sm">Bot token configured in .env</span>
                                    </>
                                ) : (
                                    <>
                                        <XCircle className="h-4 w-4 text-destructive" />
                                        <span className="text-sm text-destructive">
                                            Add TELEGRAM_BOT_TOKEN to your .env file
                                        </span>
                                    </>
                                )}
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="chat-id">Your Chat ID</Label>
                                    <Button
                                        variant="link"
                                        size="sm"
                                        className="h-auto p-0 text-xs"
                                        onClick={handleFindChatId}
                                        disabled={isFindingChatId || !telegramSettings.bot_token_configured}
                                    >
                                        {isFindingChatId ? (
                                            <>
                                                <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                                                Searching...
                                            </>
                                        ) : (
                                            <>
                                                <Search className="mr-1 h-3 w-3" />
                                                Find My Chat ID
                                            </>
                                        )}
                                    </Button>
                                </div>
                                <Input
                                    id="chat-id"
                                    type="text"
                                    placeholder="Will be auto-filled when you click 'Find My Chat ID'"
                                    value={telegramSettings.telegram_chat_id}
                                    onChange={(e) => updateTelegramSetting("telegram_chat_id", e.target.value)}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Click the <HelpCircle className="inline h-3 w-3" /> icon above for setup instructions
                                </p>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <Button
                                    onClick={handleSendTestMessage}
                                    variant="outline"
                                    disabled={isSendingTest || !telegramSettings.bot_token_configured || !telegramSettings.telegram_chat_id}
                                >
                                    {isSendingTest ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Sending...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="mr-2 h-4 w-4" />
                                            Send Test
                                        </>
                                    )}
                                </Button>
                                <Button onClick={handleSaveTelegram} disabled={isSavingTelegram}>
                                    {isSavingTelegram ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        "Save Telegram Settings"
                                    )}
                                </Button>
                                {telegramSettings.telegram_chat_id && (
                                    <Button
                                        onClick={handleUnlink}
                                        variant="ghost"
                                        size="sm"
                                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                        disabled={isUnlinking}
                                    >
                                        {isUnlinking ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Unlinking...
                                            </>
                                        ) : (
                                            <>
                                                <Unlink className="mr-2 h-4 w-4" />
                                                Unlink
                                            </>
                                        )}
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Inventory Alerts */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Shield className="h-5 w-5 text-muted-foreground" />
                            <div>
                                <CardTitle>Inventory Alerts</CardTitle>
                                <CardDescription>
                                    Configure stock level monitoring
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <Label>Low Stock Alerts</Label>
                                <p className="text-sm text-muted-foreground">
                                    Get notified when stock is running low
                                </p>
                            </div>
                            <Switch
                                checked={settings.lowStockAlerts}
                                onCheckedChange={(checked) => updateSetting("lowStockAlerts", checked)}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <Label>Low Stock Threshold</Label>
                                <p className="text-sm text-muted-foreground">
                                    Alert when stock falls below this level
                                </p>
                            </div>
                            <Select
                                value={String(settings.lowStockThreshold)}
                                onValueChange={(value) => updateSetting("lowStockThreshold", parseInt(value))}
                            >
                                <SelectTrigger className="w-24">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="5">5 units</SelectItem>
                                    <SelectItem value="10">10 units</SelectItem>
                                    <SelectItem value="20">20 units</SelectItem>
                                    <SelectItem value="50">50 units</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                {/* Save Button */}
                <Button onClick={handleSave} disabled={isSaving} className="w-fit">
                    {isSaving ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Saving...
                        </>
                    ) : (
                        "Save Settings"
                    )}
                </Button>
            </div>
        </>
    );
}
