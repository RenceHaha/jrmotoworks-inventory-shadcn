"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, Plus, Pencil, UserX, UserCheck, Users } from "lucide-react";

interface StaffMember {
    id: number;
    username: string;
    email: string | null;
    role: string;
    is_active: number;
    profile_image: string | null;
    created_at: string;
}

export function StaffManagementDialog() {
    const [open, setOpen] = useState(false);
    const [staff, setStaff] = useState<StaffMember[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);

    // Form state
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    useEffect(() => {
        if (open) {
            fetchStaff();
        }
    }, [open]);

    const fetchStaff = async () => {
        setIsLoading(true);
        try {
            const response = await fetch("/api/staff");
            if (response.ok) {
                const data = await response.json();
                setStaff(data.staff || []);
            }
        } catch (error) {
            console.error("Failed to fetch staff:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        setUsername("");
        setEmail("");
        setPassword("");
        setShowAddForm(false);
        setEditingId(null);
    };

    const handleCreateStaff = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsCreating(true);

        try {
            const response = await fetch("/api/staff", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                toast.error(data.error || "Failed to create staff");
                return;
            }

            toast.success("Staff account created successfully");
            resetForm();
            fetchStaff();
        } catch {
            toast.error("An error occurred");
        } finally {
            setIsCreating(false);
        }
    };

    const handleUpdateStaff = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingId) return;
        setIsCreating(true);

        try {
            const body: Record<string, string | number | null> = { id: editingId };
            if (username) body.username = username;
            if (email !== undefined) body.email = email;
            if (password) body.password = password;

            const response = await fetch("/api/staff", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            const data = await response.json();

            if (!response.ok) {
                toast.error(data.error || "Failed to update staff");
                return;
            }

            toast.success("Staff account updated successfully");
            resetForm();
            fetchStaff();
        } catch {
            toast.error("An error occurred");
        } finally {
            setIsCreating(false);
        }
    };

    const handleToggleActive = async (id: number, currentStatus: number) => {
        try {
            const response = await fetch("/api/staff", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, is_active: currentStatus === 1 ? 0 : 1 }),
            });

            if (!response.ok) {
                const data = await response.json();
                toast.error(data.error || "Failed to update staff status");
                return;
            }

            toast.success(currentStatus === 1 ? "Staff deactivated" : "Staff reactivated");
            fetchStaff();
        } catch {
            toast.error("An error occurred");
        }
    };

    const startEdit = (member: StaffMember) => {
        setEditingId(member.id);
        setUsername(member.username);
        setEmail(member.email || "");
        setPassword("");
        setShowAddForm(true);
    };

    const getInitials = (name: string) => name.charAt(0).toUpperCase();

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" className="w-full justify-start gap-2 text-sm font-normal">
                    <Users className="h-4 w-4 text-slate-500 mr-2" />
                    Manage Staff
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Staff Management</DialogTitle>
                    <DialogDescription>
                        Create and manage staff accounts for your inventory system
                    </DialogDescription>
                </DialogHeader>

                {/* Add/Edit Form */}
                {showAddForm ? (
                    <form onSubmit={editingId ? handleUpdateStaff : handleCreateStaff} className="space-y-4 border rounded-lg p-4">
                        <h3 className="font-semibold">
                            {editingId ? "Edit Staff Account" : "Add New Staff"}
                        </h3>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="staff-username">Username</Label>
                                <Input
                                    id="staff-username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Enter username"
                                    required={!editingId}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="staff-email">Email (optional)</Label>
                                <Input
                                    id="staff-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter email"
                                />
                            </div>
                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="staff-password">
                                    Password {editingId && "(leave blank to keep current)"}
                                </Label>
                                <Input
                                    id="staff-password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter password"
                                    required={!editingId}
                                />
                            </div>
                        </div>
                        <div className="flex gap-2 justify-end">
                            <Button type="button" variant="outline" onClick={resetForm}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isCreating}>
                                {isCreating ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        {editingId ? "Updating..." : "Creating..."}
                                    </>
                                ) : (
                                    editingId ? "Update Staff" : "Create Staff"
                                )}
                            </Button>
                        </div>
                    </form>
                ) : (
                    <Button onClick={() => setShowAddForm(true)} className="w-full sm:w-auto">
                        <Plus className="mr-2 h-4 w-4" />
                        Add Staff Account
                    </Button>
                )}

                {/* Staff List */}
                <div className="border rounded-lg">
                    {isLoading ? (
                        <div className="flex justify-center items-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : staff.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                            <p>No staff accounts yet</p>
                            <p className="text-sm">Create your first staff account above</p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>User</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {staff.map((member) => (
                                    <TableRow key={member.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={member.profile_image || undefined} />
                                                    <AvatarFallback className="bg-muted">
                                                        {getInitials(member.username)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <span className="font-medium">{member.username}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {member.email || "—"}
                                        </TableCell>
                                        <TableCell>
                                            {member.is_active === 1 ? (
                                                <Badge variant="default" className="bg-green-500">Active</Badge>
                                            ) : (
                                                <Badge variant="secondary">Inactive</Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex gap-1 justify-end">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => startEdit(member)}
                                                    title="Edit"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleToggleActive(member.id, member.is_active)}
                                                    title={member.is_active === 1 ? "Deactivate" : "Reactivate"}
                                                >
                                                    {member.is_active === 1 ? (
                                                        <UserX className="h-4 w-4 text-destructive" />
                                                    ) : (
                                                        <UserCheck className="h-4 w-4 text-green-600" />
                                                    )}
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
