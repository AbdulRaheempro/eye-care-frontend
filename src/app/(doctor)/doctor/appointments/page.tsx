"use client";

import React, { useState, useEffect } from "react";
import { appointmentAPI } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, User, CheckCircle, XCircle } from "lucide-react";

export default function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await appointmentAPI.getDoctorAppointments();
      setAppointments(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await appointmentAPI.updateAppointmentStatus(id, status);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Patient Appointments</h1>
        <p className="text-muted-foreground">Manage incoming consultation requests.</p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading appointments...</div>
      ) : appointments.length === 0 ? (
        <Card className="glass border-border/40 py-12 text-center border-dashed">
          <CardContent>
            <div className="flex justify-center mb-4"><Calendar className="h-12 w-12 text-muted-foreground opacity-20" /></div>
            <h3 className="text-lg font-bold mb-2">No Requests</h3>
            <p className="text-muted-foreground mb-4">You have no pending or scheduled appointments.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {appointments.map((appt) => (
            <Card key={appt.id} className="glass border-border/40">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <Badge variant={
                    appt.status === "Approved" ? "default" :
                    appt.status === "Declined" ? "destructive" :
                    appt.status === "Completed" ? "secondary" : "outline"
                  } className={appt.status === "Approved" ? "bg-emerald-500/20 text-emerald-500" : ""}>
                    {appt.status}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {new Date(appt.created_at).toLocaleDateString()}
                  </span>
                </div>
                <CardTitle className="text-lg mt-2 flex items-center gap-2">
                  <User className="h-5 w-5 text-muted-foreground" />
                  {appt.patient?.full_name || "Unknown Patient"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-2 bg-muted/20 p-3 rounded-lg border border-border/40">
                  <div className="flex items-center gap-2 text-sm text-foreground font-medium">
                    <Calendar className="h-4 w-4 text-primary" />
                    <span>{new Date(appt.appointment_date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-foreground font-medium">
                    <Clock className="h-4 w-4 text-primary" />
                    <span>{new Date(appt.appointment_date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                </div>
                
                {appt.notes && (
                  <div>
                    <p className="text-xs text-muted-foreground font-semibold uppercase mb-1">Patient Notes</p>
                    <p className="text-sm italic">"{appt.notes}"</p>
                  </div>
                )}

                {appt.status === "Pending" && (
                  <div className="flex gap-2 pt-2 border-t border-border/40">
                    <Button 
                      onClick={() => handleUpdateStatus(appt.id, "Approved")}
                      className="w-full bg-emerald-500 hover:bg-emerald-600 text-white"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" /> Accept
                    </Button>
                    <Button 
                      variant="destructive" 
                      onClick={() => handleUpdateStatus(appt.id, "Declined")}
                      className="w-full"
                    >
                      <XCircle className="h-4 w-4 mr-2" /> Decline
                    </Button>
                  </div>
                )}
                
                {appt.status === "Approved" && (
                  <div className="pt-2 border-t border-border/40">
                    <Button 
                      variant="outline"
                      onClick={() => handleUpdateStatus(appt.id, "Completed")}
                      className="w-full"
                    >
                      Mark as Completed
                    </Button>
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
