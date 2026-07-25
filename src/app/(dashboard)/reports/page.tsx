"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useTranslation } from "@/context/LanguageContext";
import { reportAPI } from "@/lib/api";
import { 
  FileText, 
  Search, 
  Calendar, 
  Download, 
  Activity, 
  ArrowRight,
  Filter,
  CheckCircle2,
  AlertCircle,
  Clock
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export default function ReportsPage() {
  const { t, language } = useTranslation();
  const isRTL = language === "ur";

  const [reports, setReports] = useState<any[]>([]);
  const [filteredReports, setFilteredReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await reportAPI.getAll(1, 20);
        setReports(response.data || []);
        setFilteredReports(response.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  useEffect(() => {
    let result = reports;
    if (search) {
      result = result.filter(r => 
        r.disease?.toLowerCase().includes(search.toLowerCase()) ||
        r.id?.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (statusFilter !== "all") {
      result = result.filter(r => r.status === statusFilter);
    }
    setFilteredReports(result);
  }, [search, statusFilter, reports]);

  const handleDownloadPDF = async (reportId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const response = await reportAPI.download(reportId);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `eye-report-${reportId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Failed to download PDF", err);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return (
          <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white flex items-center gap-1 w-fit">
            <CheckCircle2 className="h-3 w-3" />
            <span>Approved</span>
          </Badge>
        );
      case "rejected":
        return (
          <Badge className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-1 w-fit">
            <AlertCircle className="h-3 w-3" />
            <span>Rejected</span>
          </Badge>
        );
      case "follow_up":
        return (
          <Badge className="bg-amber-500 hover:bg-amber-600 text-white flex items-center gap-1 w-fit">
            <Clock className="h-3 w-3" />
            <span>Follow Up</span>
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary" className="flex items-center gap-1 w-fit">
            <Clock className="h-3 w-3" />
            <span>Pending</span>
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className={cn(
        "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4",
        isRTL && "sm:flex-row-reverse"
      )}>
        <div className={cn(isRTL && "text-right")}>
          <h1 className="text-3xl font-extrabold tracking-tight">AI Medical Reports</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Access and download your comprehensive AI eye health diagnostic reports.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className={cn(
        "flex flex-col sm:flex-row gap-4 items-center bg-card/40 backdrop-blur-md p-4 rounded-xl border border-border/30 shadow-sm",
        isRTL && "sm:flex-row-reverse"
      )}>
        <div className="relative w-full sm:flex-1">
          <Search className={cn("absolute top-3 h-4 w-4 text-muted-foreground", isRTL ? "right-3" : "left-3")} />
          <Input
            placeholder="Search by disease name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={cn("w-full h-10 bg-background/50", isRTL ? "pr-10 text-right" : "pl-10")}
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto shrink-0">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[160px] h-10 bg-background/50">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                <SelectValue placeholder="Status" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="follow_up">Need Follow Up</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Reports Grid */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : filteredReports.length === 0 ? (
        <Card className="glass border-border/30 py-16 text-center shadow-lg">
          <CardContent className="flex flex-col items-center justify-center space-y-4">
            <FileText className="h-12 w-12 text-primary opacity-30 floating" />
            <h3 className="text-xl font-bold">No Medical Reports Found</h3>
            <p className="text-muted-foreground text-sm max-w-sm">
              Run an eye scan assessment first to generate detailed medical diagnostic reports.
            </p>
            <Button asChild className="gradient-primary text-white font-semibold">
              <Link href="/scan">Analyze Eye Now</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredReports.map((report) => (
            <Link key={report.id} href={`/reports/${report.id}`} className="block group">
              <Card className="glass border-border/30 hover:border-primary/50 shadow-md card-hover h-full flex flex-col justify-between overflow-hidden">
                <CardHeader className={cn("pb-3", isRTL && "text-right")}>
                  <div className={cn("flex justify-between items-start mb-2", isRTL && "flex-row-reverse")}>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(report.created_at).toLocaleDateString()}
                    </span>
                    {getStatusBadge(report.status)}
                  </div>
                  <CardTitle className="text-lg font-bold group-hover:text-primary transition-colors">
                    {report.disease || "Eye Assessment Report"}
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    Diagnostic report for detected condition and risk evaluation details.
                  </CardDescription>
                </CardHeader>
                
                <CardFooter className="bg-muted/10 border-t border-border/20 py-3 px-6 flex justify-between items-center text-xs mt-auto">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-primary hover:text-primary/80 gap-1 p-0"
                    onClick={(e) => handleDownloadPDF(report.id, e)}
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download PDF</span>
                  </Button>
                  <span className="text-muted-foreground flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>View</span>
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
