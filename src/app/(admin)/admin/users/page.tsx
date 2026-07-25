"use client";

import React, { useState, useEffect } from "react";
import { useTranslation } from "@/context/LanguageContext";
import { adminAPI } from "@/lib/api";
import { 
  Users, 
  Search, 
  Trash2, 
  ShieldAlert, 
  CheckCircle,
  Calendar,
  AlertCircle,
  ShieldCheck
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function AdminUsersPage() {
  const { t, language } = useTranslation();
  const isRTL = language === "ur";

  const [users, setUsers] = useState<any[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await adminAPI.getUsers(1, 50);
        setUsers(response.data || []);
        setFilteredUsers(response.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  useEffect(() => {
    let result = users;
    if (search) {
      result = result.filter(u => 
        u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (roleFilter !== "all") {
      result = result.filter(u => u.role === roleFilter);
    }
    setFilteredUsers(result);
  }, [search, roleFilter, users]);

  const handleRoleChange = async (userId: string, role: string) => {
    setError(null);
    setSuccess(null);
    try {
      await adminAPI.updateUserRole(userId, role);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role } : u));
      setSuccess("User role updated successfully.");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to update user role.");
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user account? This cannot be undone.")) return;
    setError(null);
    setSuccess(null);
    try {
      await adminAPI.deleteUser(userId);
      setUsers(prev => prev.filter(u => u.id !== userId));
      setSuccess("User deleted successfully.");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to delete user account.");
    }
  };

  return (
    <div className="space-y-6">
      <div className={cn(isRTL && "text-right")}>
        <h1 className="text-3xl font-extrabold tracking-tight font-sans">User Management</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Edit user authorization roles, approve specialists, or remove account credentials.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center bg-card/40 backdrop-blur-md p-4 rounded-xl border border-border/30 shadow-sm">
        <div className="relative w-full sm:flex-1">
          <Search className="absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 bg-background/50"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto shrink-0">
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-[160px] h-10 bg-background/50">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <SelectValue placeholder="Filter Role" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="patient">Patient</SelectItem>
              <SelectItem value="doctor">Doctor</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 text-emerald-600 text-sm border border-emerald-500/20">
          <CheckCircle className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Users table */}
      <Card className="glass border-border/30 shadow-lg overflow-hidden">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground space-y-2">
              <ShieldAlert className="h-10 w-10 text-primary opacity-45 floating" />
              <p className="text-sm font-medium">No registered users match your search filters.</p>
            </div>
          ) : (
            <div className="relative w-full overflow-auto">
              <table className="w-full caption-bottom text-sm">
                <thead>
                  <tr className="border-b border-border/40 bg-muted/20">
                    <th className="h-12 px-6 text-left align-middle font-semibold text-muted-foreground">User Profile</th>
                    <th className="h-12 px-6 text-left align-middle font-semibold text-muted-foreground">Email</th>
                    <th className="h-12 px-6 text-left align-middle font-semibold text-muted-foreground">System Role</th>
                    <th className="h-12 px-6 text-left align-middle font-semibold text-muted-foreground">Date Registered</th>
                    <th className="h-12 px-6 text-left align-middle font-semibold text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((item) => (
                    <tr key={item.id} className="border-b border-border/20 transition-colors hover:bg-muted/40">
                      <td className="p-6 align-middle">
                        <span className="font-semibold">{item.full_name || "N/A"}</span>
                      </td>
                      <td className="p-6 align-middle text-muted-foreground">{item.email}</td>
                      <td className="p-6 align-middle">
                        <Select 
                          value={item.role || "patient"} 
                          onValueChange={(val) => handleRoleChange(item.id, val)}
                        >
                          <SelectTrigger className="w-[120px] h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="patient">Patient</SelectItem>
                            <SelectItem value="doctor">Doctor</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="p-6 align-middle text-muted-foreground text-xs">
                        <div className="flex items-center gap-1.5 justify-start">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>{new Date(item.created_at).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="p-6 align-middle">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleDeleteUser(item.id)}
                          className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
