"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslation } from "@/context/LanguageContext";
import { reportAPI, authAPI } from "@/lib/api";
import { 
  FileText, 
  Download, 
  UserCheck, 
  AlertTriangle, 
  Calendar, 
  User, 
  ArrowLeft,
  Users,
  RefreshCw,
  Send,
  MessageSquare,
  Activity,
  Volume2
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export default function ReportDetailPage() {
  const { id } = useParams() as { id: string };
  const { t, language } = useTranslation();
  const router = useRouter();
  const isRTL = language === "ur";

  const [report, setReport] = useState<any>(null);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState("general");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [downloadingPDF, setDownloadingPDF] = useState(false);
  const [reading, setReading] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const [repRes, docsRes] = await Promise.all([
          reportAPI.getById(id),
          authAPI.getDoctors()
        ]);
        setReport(repRes.data);
        setDoctors(docsRes.data || []);
      } catch (err: any) {
        console.error(err);
        setError("Failed to load report details.");
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const handleSendToDoctor = async () => {
    const targetId = selectedDoctor || "general";
    setSending(true);
    setError(null);

    try {
      await reportAPI.sendToDoctor(id, targetId);
      // Reload report details
      const response = await reportAPI.getById(id);
      setReport(response.data);
      setDialogOpen(false);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to send report to doctor.");
    } finally {
      setSending(false);
    }
  };

  const handleDownloadPDF = async () => {
    setDownloadingPDF(true);
    try {
      const response = await reportAPI.download(id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `medical-report-bilingual-${id.slice(0,6)}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Failed to download PDF", err);
    } finally {
      setDownloadingPDF(false);
    }
  };

  const handleReadAloudLang = async (lang: 'en' | 'ur') => {
    if (reading) {
      setReading(false);
      return;
    }

    if (!report) return;

    let textToRead = '';

    if (lang === 'ur' && report.content_ur) {
      textToRead = `
        اے آئی تشخیصی رپورٹ۔
        بیماری: ${report.disease}۔
        شدت کی سطح: ${report.content_ur.severity_level || 'درمیانی'}۔
        تفصیل: ${report.content_ur.explanation || ''}۔
        ہنگامی انتباہ: ${report.content_ur.emergency_warning || 'کوئی نہیں'}۔
      `;
    } else if (report.content_en) {
      textToRead = `
        AI Assessment Report.
        Primary Detection: ${report.disease}.
        Severity Level: ${report.content_en.severity_level || 'Moderate'}.
        Disease Explanation: ${report.content_en.explanation || ''}.
        Emergency Warning: ${report.content_en.emergency_warning || 'None'}.
      `;
    }

    if (!textToRead.trim()) return;

    try {
      setReading(true);
      const token = localStorage.getItem('access_token');
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const encoded = encodeURIComponent(textToRead.trim());
      const res = await fetch(`${API_URL}/api/tts/speak?text=${encoded}&lang=${lang}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('TTS failed');

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.onended = () => {
        setReading(false);
        URL.revokeObjectURL(url);
      };
      audio.onerror = () => setReading(false);
      audio.play();
    } catch (err) {
      console.error('TTS error:', err);
      setReading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="max-w-md mx-auto py-8">
        <Card className="glass border-destructive/20 text-center">
          <CardHeader>
            <AlertTriangle className="h-10 w-10 text-destructive mx-auto" />
            <CardTitle className="text-xl font-bold mt-2">Error Loading Report</CardTitle>
            <CardDescription>{error || "Report not found."}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push("/reports")} className="w-full">
              Back to Reports
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const contentEn = report.content_en || {};
  const contentUr = report.content_ur || {};

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-emerald-500 text-white font-semibold">Approved</Badge>;
      case "rejected":
        return <Badge className="bg-red-500 text-white font-semibold">Rejected</Badge>;
      case "follow_up":
        return <Badge className="bg-amber-500 text-white font-semibold">Need Follow Up</Badge>;
      default:
        return <Badge variant="secondary" className="font-semibold">Pending Review</Badge>;
    }
  };

  const renderReportBody = (content: any, isUrdu = false) => {
    return (
      <div className={cn("space-y-6", isUrdu ? "font-urdu text-right" : "text-left")}>
        {/* Row of quick stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="p-4 rounded-xl bg-card border border-border/50">
            <span className="text-xs text-muted-foreground block mb-1">Condition Detected</span>
            <span className="text-base font-bold text-foreground">{content.disease_name || report.disease}</span>
          </div>
          <div className="p-4 rounded-xl bg-card border border-border/50">
            <span className="text-xs text-muted-foreground block mb-1">AI Confidence Score</span>
            <span className="text-base font-bold text-foreground">{content.confidence_score || `${Math.round(report.confidence * 100)}%`}</span>
          </div>
          <div className="p-4 rounded-xl bg-card border border-border/50">
            <span className="text-xs text-muted-foreground block mb-1">Severity Level</span>
            <span className="text-base font-bold text-foreground">{content.severity_level || "Moderate"}</span>
          </div>
        </div>

        {/* Section Blocks */}
        {[
          { title: isUrdu ? "بیماری کی تفصیل" : "Disease Explanation", content: content.explanation },
          { title: isUrdu ? "علامات" : "Symptoms", content: content.symptoms },
          { title: isUrdu ? "وجوہات" : "Causes", content: content.causes },
          { title: isUrdu ? "خطرہ کے عوامل" : "Risk Factors", content: content.risk_factors },
          { title: isUrdu ? "احتیاطی تدابیر" : "Preventive Measures", content: content.preventive_measures },
          { title: isUrdu ? "تجویز کردہ ٹیسٹ" : "Recommended Tests", content: content.recommended_tests },
          { title: isUrdu ? "ممکنہ علاج" : "Suggested Treatment", content: content.suggested_treatment },
        ].map((sec, idx) => (
          <div key={idx} className="space-y-2 border-b border-border/30 pb-4 last:border-0 last:pb-0">
            <h3 className="text-md font-bold text-foreground">{sec.title}</h3>
            {Array.isArray(sec.content) ? (
              <ul className={cn("list-disc pl-5 space-y-1 text-sm text-muted-foreground", isUrdu && "pr-5 pl-0")}>
                {sec.content.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground leading-relaxed">{sec.content || "N/A"}</p>
            )}
          </div>
        ))}

        {/* Warnings & Disclaimer */}
        {content.emergency_warning && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500">
            <h4 className="font-bold flex items-center gap-2 mb-1">
              <AlertTriangle className="h-4 w-4" />
              <span>{isUrdu ? "ہنگامی انتباہ" : "Emergency Warning"}</span>
            </h4>
            <p className="text-xs leading-relaxed">{content.emergency_warning}</p>
          </div>
        )}

        <div className="p-4 rounded-xl bg-card border border-border/50 text-[10px] text-muted-foreground leading-relaxed">
          <span className="font-bold uppercase tracking-wider block mb-1">AI Disclaimer</span>
          {content.disclaimer || "This report is generated by an artificial intelligence model and is intended for informational and screening purposes only. It does not replace professional medical diagnosis, advice, or treatment."}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-6">
      {/* Back button & Action Header */}
      <div className={cn("flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4", isRTL && "sm:flex-row-reverse")}>
        <Button variant="ghost" onClick={() => router.push("/reports")} className="w-fit">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Reports
        </Button>

        <div className="flex gap-2">
          {/* Read Aloud Buttons - English & Urdu */}
          {reading ? (
            <Button variant="destructive" className="gap-2 h-10 px-4" onClick={() => { window.speechSynthesis.cancel(); setReading(false); }}>
              <Volume2 className="h-4 w-4 animate-pulse" />
              <span className="hidden sm:inline">Stop</span>
            </Button>
          ) : (
            <div className="flex gap-1">
              <Button variant="outline" className="gap-2 h-10 px-3 text-xs" onClick={() => handleReadAloudLang('en')} title="Read in English">
                <Volume2 className="h-4 w-4" />
                <span>EN</span>
              </Button>
              <Button variant="outline" className="gap-2 h-10 px-3 text-xs font-urdu" onClick={() => handleReadAloudLang('ur')} title="اردو میں پڑھیں">
                <Volume2 className="h-4 w-4" />
                <span>اردو</span>
              </Button>
            </div>
          )}

          {/* Download PDF - Bilingual */}
          <Button variant="outline" className="gap-2 h-10 px-4" onClick={handleDownloadPDF} disabled={downloadingPDF}>
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">{downloadingPDF ? "Generating..." : "Download PDF"}</span>
          </Button>

          {/* Send to Doctor Trigger */}
          {report.status !== "approved" && (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2 h-10 px-4">
                  <Users className="h-4 w-4" />
                  <span>Send to Doctor</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Verify with Specialist</DialogTitle>
                  <DialogDescription>
                    Select an ophthalmologist to verify this AI-generated diagnostic report.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Available Doctors / Medical Portal</label>
                    <Select value={selectedDoctor} onValueChange={setSelectedDoctor}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose doctor or portal" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General Medical Portal (Any Available Specialist)</SelectItem>
                        {doctors.map((doc) => (
                          <SelectItem key={doc.id} value={doc.id}>
                            {doc.full_name || doc.email}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                  <Button 
                    onClick={handleSendToDoctor} 
                    disabled={sending} 
                    className="gradient-primary text-white font-semibold"
                  >
                    {sending ? "Sending..." : "Submit to Doctor Portal"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}

          {/* Download PDF button */}
          <Button onClick={handleDownloadPDF} className="gradient-primary text-white gap-2 h-10 px-6">
            <Download className="h-4 w-4" />
            <span>Download PDF</span>
          </Button>
        </div>
      </div>

      {/* Main Report Details */}
      <Card className="glass border-border/30 shadow-xl overflow-hidden">
        <CardHeader className={cn("border-b border-border/30 pb-4", isRTL && "text-right")}>
          <div className={cn("flex justify-between items-center", isRTL && "flex-row-reverse")}>
            <div className="space-y-1">
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <FileText className="h-6 w-6 text-primary" />
                <span>AI Clinical Diagnosis Report</span>
              </CardTitle>
              <CardDescription className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>Generated on {new Date(report.created_at).toLocaleDateString()}</span>
              </CardDescription>
            </div>
            {getStatusBadge(report.status)}
          </div>
        </CardHeader>

        <CardContent className="p-6">
          <Tabs defaultValue="en" className="w-full">
            <div className="flex justify-center mb-6">
              <TabsList className="grid w-40 grid-cols-2">
                <TabsTrigger value="en">English</TabsTrigger>
                <TabsTrigger value="ur">اردو</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="en">
              {renderReportBody(contentEn, false)}
            </TabsContent>

            <TabsContent value="ur">
              {renderReportBody(contentUr, true)}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Doctor Review Notes Section */}
      {(report.doctor_review || contentEn.doctor_review) && (
        <Card className="glass border-emerald-500/20 bg-emerald-500/5 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2 text-emerald-500">
              <UserCheck className="h-5 w-5" />
              <span>{isUrdu ? "ماہر چشم کی رائے اور تجاویز" : "Specialist Verification Notes"}</span>
            </CardTitle>
            <CardDescription>{isUrdu ? "ڈاکٹر کی جانب سے تصدیق اور طبی مشورہ" : "Notes and recommendations added by the ophthalmologist"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className={cn("flex items-center gap-2 mb-4", isUrdu && "flex-row-reverse")}>
              <span className="text-sm font-semibold">{isUrdu ? "ڈاکٹر کا فیصلہ:" : "Doctor's Decision:"}</span>
              <Badge variant={report.status === "approved" ? "default" : "destructive"} className={report.status === "approved" ? "bg-emerald-500" : ""}>
                {report.status.toUpperCase()}
              </Badge>
            </div>
            
            <div className={isUrdu ? "font-urdu text-right" : "text-left"}>
              <span className="text-xs text-muted-foreground block mb-1">
                {isUrdu ? "طبی رائے:" : "Clinical Review & Recommendations:"}
              </span>
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                {isUrdu 
                  ? (contentUr.doctor_review || report.doctor_review) 
                  : (contentEn.doctor_review || report.doctor_review)}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
