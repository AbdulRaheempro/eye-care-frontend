"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useTranslation } from "@/context/LanguageContext";
import { scanAPI } from "@/lib/api";
import { 
  Camera, 
  Search, 
  Calendar, 
  Filter, 
  ArrowRight,
  TrendingUp,
  FileText,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export default function HistoryPage() {
  const { t, language } = useTranslation();
  const isRTL = language === "ur";

  const [history, setHistory] = useState<any[]>([]);
  const [filteredHistory, setFilteredHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [diseaseFilter, setDiseaseFilter] = useState("all");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await scanAPI.getHistory(1, 50);
        setHistory(response.data || []);
        setFilteredHistory(response.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  useEffect(() => {
    let result = history;
    if (search) {
      result = result.filter(h => 
        h.disease?.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (diseaseFilter !== "all") {
      result = result.filter(h => h.disease === diseaseFilter);
    }
    setFilteredHistory(result);
  }, [search, diseaseFilter, history]);

  const handleDeleteScan = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this scan from your history?")) return;

    try {
      await scanAPI.delete(id);
      setHistory(prev => prev.filter(h => h.id !== id));
    } catch (err) {
      console.error("Failed to delete scan", err);
    }
  };

  const getDiseases = () => {
    const set = new Set(history.map(h => h.disease).filter(Boolean));
    return Array.from(set);
  };

  return (
    <div className="space-y-6">
      <div className={cn(
        "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4",
        isRTL && "sm:flex-row-reverse"
      )}>
        <div className={cn(isRTL && "text-right")}>
          <h1 className="text-3xl font-extrabold tracking-tight">Diagnosis Scan History</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Complete list of all your historical eye scans and AI-assisted diagnoses.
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
          <Select value={diseaseFilter} onValueChange={setDiseaseFilter}>
            <SelectTrigger className="w-[180px] h-10 bg-background/50">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                <SelectValue placeholder="Disease Type" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Diseases</SelectItem>
              {getDiseases().map((disease: any) => (
                <SelectItem key={disease} value={disease}>
                  {disease}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* History table */}
      <Card className="glass border-border/30 shadow-lg overflow-hidden">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground space-y-4">
              <Camera className="h-12 w-12 text-primary opacity-30 floating" />
              <h3 className="text-xl font-bold">No History Found</h3>
              <p className="text-muted-foreground text-sm max-w-sm">
                You haven't run any eye scans yet. Start uploading images to begin tracking.
              </p>
              <Button asChild className="gradient-primary text-white font-semibold">
                <Link href="/scan">Run Eye Diagnostics</Link>
              </Button>
            </div>
          ) : (
            <div className="relative w-full overflow-auto">
              <table className="w-full caption-bottom text-sm">
                <thead>
                  <tr className="border-b border-border/40 bg-muted/30">
                    <th className={cn("h-12 px-6 text-left align-middle font-semibold text-muted-foreground", isRTL && "text-right")}>Photo</th>
                    <th className={cn("h-12 px-6 text-left align-middle font-semibold text-muted-foreground", isRTL && "text-right")}>Disease Result</th>
                    <th className={cn("h-12 px-6 text-left align-middle font-semibold text-muted-foreground", isRTL && "text-right")}>Confidence Score</th>
                    <th className={cn("h-12 px-6 text-left align-middle font-semibold text-muted-foreground", isRTL && "text-right")}>Date Analyzed</th>
                    <th className={cn("h-12 px-6 text-left align-middle font-semibold text-muted-foreground", isRTL && "text-right")}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.map((scan) => (
                    <tr key={scan.id} className="border-b border-border/20 transition-colors hover:bg-muted/40">
                      <td className="p-6 align-middle">
                        <div className="relative h-12 w-12 overflow-hidden rounded-lg border border-border/50 bg-muted/15 shadow-sm">
                          {scan.image_url ? (
                            <img src={scan.image_url} alt="Retinal Photo" className="object-cover h-full w-full" />
                          ) : (
                            <Camera className="h-5 w-5 m-3.5 text-muted-foreground" />
                          )}
                        </div>
                      </td>
                      <td className={cn("p-6 align-middle font-semibold", isRTL && "text-right")}>
                        <Badge variant={scan.disease === "Normal" ? "secondary" : "destructive"} className="px-2.5 py-0.5">
                          {scan.disease}
                        </Badge>
                      </td>
                      <td className={cn("p-6 align-middle font-medium text-foreground", isRTL && "text-right")}>
                        {Math.round(scan.confidence * 100)}%
                      </td>
                      <td className={cn("p-6 align-middle text-muted-foreground text-xs", isRTL && "text-right")}>
                        <div className="flex items-center gap-1.5 justify-start">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>{new Date(scan.created_at).toLocaleString()}</span>
                        </div>
                      </td>
                      <td className="p-6 align-middle">
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" asChild className="h-8 shadow-sm">
                            <Link href={`/scan/${scan.id}`}>View Result</Link>
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={(e) => handleDeleteScan(scan.id, e)}
                            className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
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
