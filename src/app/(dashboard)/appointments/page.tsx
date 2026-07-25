"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { appointmentAPI, authAPI } from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Stethoscope, FileText } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";

export default function PatientAppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  
  // Form state
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [apptRes, docRes] = await Promise.all([
        appointmentAPI.getPatientAppointments(),
        authAPI.getDoctors()
      ]);
      setAppointments(apptRes.data || []);
      setDoctors(docRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBookAppointment = async () => {
    if (!selectedDoctor || !date) return;
    setBooking(true);
    try {
      const isoDate = new Date(date).toISOString();
      await appointmentAPI.createAppointment({
        doctor_id: selectedDoctor,
        appointment_date: isoDate,
        notes: notes
      });
      setDialogOpen(false);
      fetchData(); // Refresh list
    } catch (err) {
      console.error(err);
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Appointments</h1>
          <p className="text-muted-foreground">Manage your clinic visits and online consultations.</p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gradient-primary text-white shadow-md shadow-primary/20 gap-2">
              <Calendar className="h-4 w-4" />
              Book Appointment
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request Appointment</DialogTitle>
              <DialogDescription>
                Select a doctor and your preferred date/time. The doctor will review your request.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Select Specialist</label>
                <Select value={selectedDoctor} onValueChange={setSelectedDoctor}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    {doctors.map(d => (
                      <SelectItem key={d.id} value={d.id}>{d.full_name || d.email}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Date & Time</label>
                <Input 
                  type="datetime-local" 
                  value={date} 
                  onChange={e => setDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Reason / Notes (Optional)</label>
                <Input 
                  placeholder="E.g., Follow up on Glaucoma report" 
                  value={notes} 
                  onChange={e => setNotes(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleBookAppointment} disabled={booking || !selectedDoctor || !date} className="gradient-primary text-white">
                {booking ? "Submitting..." : "Submit Request"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading appointments...</div>
      ) : appointments.length === 0 ? (
        <Card className="glass border-border/40 py-12 text-center border-dashed">
          <CardContent>
            <div className="flex justify-center mb-4"><Calendar className="h-12 w-12 text-muted-foreground opacity-20" /></div>
            <h3 className="text-lg font-bold mb-2">No Appointments</h3>
            <p className="text-muted-foreground mb-4">You don't have any upcoming or past appointments.</p>
            <Button variant="outline" onClick={() => setDialogOpen(true)}>Book your first appointment</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {appointments.map((appt) => (
            <Card key={appt.id} className="glass border-border/40 hover:border-primary/30 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <Badge variant={
                    appt.status === "Approved" ? "default" :
                    appt.status === "Declined" ? "destructive" :
                    appt.status === "Completed" ? "secondary" : "outline"
                  } className={appt.status === "Approved" ? "bg-emerald-500/20 text-emerald-500" : ""}>
                    {appt.status}
                  </Badge>
                  <Stethoscope className="h-4 w-4 text-muted-foreground" />
                </div>
                <CardTitle className="text-lg mt-2">{appt.doctor?.full_name || "Unknown Doctor"}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(appt.appointment_date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>{new Date(appt.appointment_date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
                {appt.notes && (
                  <div className="flex items-start gap-2 text-sm text-muted-foreground mt-2 bg-muted/30 p-2 rounded-md">
                    <FileText className="h-4 w-4 mt-0.5 shrink-0" />
                    <span className="line-clamp-2 italic">"{appt.notes}"</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
