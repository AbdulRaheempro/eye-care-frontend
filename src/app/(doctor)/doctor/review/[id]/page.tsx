"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslation } from "@/context/LanguageContext";
import { doctorAPI } from "@/lib/api";
import { 
  FileText, 
  UserCheck, 
  AlertTriangle, 
  AlertCircle,
  Calendar, 
  User, 
  ArrowLeft,
  RefreshCw,
  Camera,
  CheckCircle,
  ThumbsUp,
  XCircle,
  Clock
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export default function DoctorReviewDetailPage() {
  const { id } = useParams() as { id: string };
  const { t, language } = useTranslation();
  const router = useRouter();
  const isRTL = language === "ur";

  const [review, setReview] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [status, setStatus] = useState("");
  const [notes, setNotes] = useState("");
  const [recommendations, setRecommendations] = useState("");
  const [flaggedForRetraining, setFlaggedForRetraining] = useState(false);

  useEffect(() => {
    const fetchReviewDetails = async () => {
      try {
        const response = await doctorAPI.getReview(id);
        const data = response.data;
        setReview(data);
        setStatus(data.status === "pending" || data.status === "verified" ? "approved" : data.status);
        setNotes(data.doctor_review || data.notes || "");
        setRecommendations(data.recommendations || "");
      } catch (err) {
        console.error(err);
        setError("Failed to load review details.");
      } finally {
        setLoading(false);
      }
    };
    fetchReviewDetails();
  }, [id]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      await doctorAPI.submitReview(id, {
        status,
        review_notes: notes,
        notes,
        recommendations,
        flagged_for_retraining: flaggedForRetraining
      });
      router.push("/doctor");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to submit doctor review verification.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error && !review) {
    return (
      <div className="max-w-md mx-auto py-8">
        <Card className="glass border-destructive/20 text-center">
          <CardHeader>
            <AlertTriangle className="h-10 w-10 text-destructive mx-auto" />
            <CardTitle className="text-xl font-bold mt-2">Error</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push("/doctor")} className="w-full">
              Back to Portal
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-6">
      <Button variant="ghost" onClick={() => router.push("/doctor")} className="w-fit">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Portal
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Columns: Patient Details & Image */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="glass border-border/30 overflow-hidden shadow-lg">
            <CardHeader className={cn("border-b border-border/30", isRTL && "text-right")}>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                <span>Patient Assessment Case</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Patient Basic Stats */}
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 text-sm">
                <div>
                  <span className="text-xs text-muted-foreground block">Patient Name:</span>
                  <span className="font-bold">{review.patient_name || review.patient_email || "N/A"}</span>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground block">Age:</span>
                  <span className="font-bold">{review.patient_age || "N/A"}</span>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground block">Gender:</span>
                  <span className="font-bold capitalize">{review.patient_gender || "N/A"}</span>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground block">Date Submitted:</span>
                  <span className="font-bold">{new Date(review.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Patient Retina Image */}
              <div className="flex flex-col items-center justify-center p-4 bg-muted/15 rounded-2xl border border-border/40">
                <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider block mb-2">Fundus Retinal Scan</span>
                <div className="relative aspect-square w-full max-w-[280px] overflow-hidden rounded-xl border border-border shadow-md">
                  {review.image_url ? (
                    <img src={review.image_url} alt="Patient retina" className="object-cover h-full w-full" />
                  ) : (
                    <Camera className="h-10 w-10 text-muted-foreground m-28" />
                  )}
                </div>
              </div>

              {/* AI Diagnosis Details */}
              <div className="space-y-4 border-t border-border/30 pt-4">
                <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider block">AI Classification Result</span>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs text-muted-foreground block">AI Primary Prediction:</span>
                    <Badge variant={review.disease === "Normal" ? "secondary" : "destructive"} className="text-sm font-bold">
                      {review.disease}
                    </Badge>
                  </div>
                  <div className="space-y-1 text-right">
                    <span className="text-xs text-muted-foreground block">Confidence Score:</span>
                    <span className="text-lg font-bold text-foreground">{Math.round(review.confidence * 100)}%</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Submission Form */}
        <div className="lg:col-span-1">
          <Card className="glass border-border/30 shadow-lg sticky top-24">
            <CardHeader className={cn(isRTL && "text-right")}>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-secondary" />
                <span>Submit Clinical Review</span>
              </CardTitle>
              <CardDescription>Add notes and confirm clinical assessment verification</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitReview} className="space-y-4">
                {error && (
                  <div className={cn(
                    "flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20",
                    isRTL && "flex-row-reverse text-right"
                  )}>
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="status">Verification Status</Label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger id="status">
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="approved">Approve / Verified</SelectItem>
                      <SelectItem value="rejected">Reject AI diagnosis</SelectItem>
                      <SelectItem value="follow_up">Request Patient Follow Up</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Clinical Review Notes</Label>
                  <Textarea
                    id="notes"
                    required
                    placeholder="Enter patient assessment notes here..."
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="recs">Recommendations & Actions</Label>
                  <Textarea
                    id="recs"
                    placeholder="Enter recommended treatment plan or tests..."
                    rows={3}
                    value={recommendations}
                    onChange={(e) => setRecommendations(e.target.value)}
                  />
                </div>

                <div className="flex items-center space-x-2 p-3 bg-destructive/5 rounded-lg border border-destructive/20 mt-4">
                  <input 
                    type="checkbox" 
                    id="flagRetrain" 
                    className="w-4 h-4 rounded border-destructive/50 text-destructive focus:ring-destructive/20"
                    checked={flaggedForRetraining}
                    onChange={(e) => setFlaggedForRetraining(e.target.checked)}
                  />
                  <div className="space-y-0.5">
                    <Label htmlFor="flagRetrain" className="font-semibold text-destructive">
                      Flag AI Prediction as Incorrect
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Send this case to the active learning queue to improve the AI model.
                    </p>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={saving}
                  className="w-full mt-2 gradient-primary text-white font-semibold shadow-lg shadow-primary/20"
                >
                  {saving ? "Submitting..." : "Submit Case Review"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
