"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { GlassCard } from "@/components/shared/GlassCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AnimatedContainer } from "@/components/shared/AnimatedContainer";
import { GradientButton } from "@/components/shared/GradientButton";
import { useToast } from "@/providers/ToastProvider";
import { ScanningModal } from "@/components/dashboard/ScanningModal";
import { getAllDocsFromCol, updateDocById } from "@/lib/firebase/firestore";
import { Booking, Service } from "@/types/models";
import { 
  ClipboardList, 
  Clock, 
  CalendarDays, 
  Sparkles, 
  UserCheck,
  Scan,
  TrendingUp,
  Loader2
} from "lucide-react";

interface TaskItem {
  id: string; // Booking ID
  customerName: string;
  vehicleModel: string;
  serviceName: string;
  time: string;
  date: string;
  completed: boolean;
  status: Booking["status"];
}

export default function StaffDashboardPage() {
  const { success, error } = useToast();
  const [isScanOpen, setIsScanOpen] = useState(false);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);

  const fetchStaffTasks = useCallback(async () => {
    setLoadingTasks(true);
    try {
      // 1. Fetch services to resolve names
      const allServices = await getAllDocsFromCol<Service>("services");
      const serviceMap: Record<string, string> = {};
      allServices.forEach((s) => {
        serviceMap[s.id] = s.name;
      });

      // 2. Fetch bookings
      const allBookings = await getAllDocsFromCol<Booking>("bookings");
      
      // Map bookings to TaskItem checklist
      const mappedTasks: TaskItem[] = allBookings.map((b) => ({
        id: b.id,
        customerName: b.customerName,
        vehicleModel: b.phoneNumber ? `Phone: ${b.phoneNumber}` : "Vehicle client",
        serviceName: b.serviceId
          ? b.serviceId
              .split(",")
              .map((id) => serviceMap[id] || "AutoGlow Premium Service")
              .join(" + ")
          : "AutoGlow Premium Service",
        time: b.timeSlot,
        date: b.date,
        completed: b.status === "completed",
        status: b.status
      }));

      // Sort: Scheduled and In-Progress first, newest dates first
      mappedTasks.sort((a, b) => {
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1; // incomplete first
        }
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      });

      setTasks(mappedTasks);
    } catch (err) {
      console.error("Failed to load staff checklists:", err);
      error("Failed to load active detailing checksheets.");
    } finally {
      setLoadingTasks(false);
    }
  }, [error]);

  useEffect(() => {
    fetchStaffTasks();
  }, [fetchStaffTasks]);

  const handleToggleTask = async (taskId: string, currentCompleted: boolean) => {
    const nextStatus: Booking["status"] = currentCompleted ? "scheduled" : "completed";
    try {
      await updateDocById("bookings", taskId, { status: nextStatus });
      
      if (nextStatus === "completed") {
        try {
          const { getDocById } = await import("@/lib/firebase/firestore");
          const { sendWhatsAppMessage } = await import("@/lib/notifications/whatsapp");
          const booking = await getDocById<Booking>("bookings", taskId);
          if (booking && booking.phoneNumber) {
            let optIn = true;
            if (booking.userId) {
              const userProfile = await getDocById<{ whatsappOptIn?: boolean }>("users", booking.userId);
              if (userProfile && userProfile.whatsappOptIn === false) {
                optIn = false;
              }
            }
            if (optIn) {
              await sendWhatsAppMessage(booking.phoneNumber, "ready_for_pickup", {
                customerName: booking.customerName || "Customer",
                bookingId: taskId
              });
            }
          }
        } catch (wsErr) {
          console.error("Failed to dispatch WhatsApp pickup alert:", wsErr);
        }
      }

      success(
        currentCompleted
          ? "Task reset back to scheduled queue."
          : "Task marked as completed! Synced to client portal database."
      );
      fetchStaffTasks();
    } catch (err) {
      console.error("Failed to toggle task:", err);
      error("Failed to update task check-in status.");
    }
  };

  const activeCount = tasks.filter((t) => !t.completed).length;
  const completionPercentage = tasks.length > 0 
    ? Math.round(((tasks.length - activeCount) / tasks.length) * 100)
    : 0;

  return (
    <ProtectedRoute allowedRoles={["super_admin", "admin", "staff"]}>
      <div className="space-y-8 max-w-5xl select-none text-left">
        
        {/* Page Header */}
        <AnimatedContainer type="slide-up" delay={0.05} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <SectionHeading
            badge="Detailing Crew"
            title="Technician Portal"
            subtitle="View active work checksheets, log completed detailing steps, and coordinate slots."
          />
          
          <div className="shrink-0 flex items-center gap-3 flex-wrap w-full md:w-auto">
            {/* Quick scan trigger */}
            <GradientButton
              variant="purple"
              className="h-11 px-5 text-xs font-extrabold shrink-0 cursor-pointer flex items-center gap-2 w-full sm:w-auto"
              onClick={() => setIsScanOpen(true)}
            >
              <Scan className="w-4 h-4 text-white animate-pulse" />
              Scan QR Codes
            </GradientButton>

            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.01] border border-white/[0.04] shrink-0 w-full sm:w-auto">
              <Clock className="w-4.5 h-4.5 text-neon-cyan" />
              <div className="flex flex-col leading-none">
                <span className="text-[10px] font-bold text-white font-mono">08:00 AM - 05:00 PM</span>
                <span className="text-[8px] text-gray-500 font-medium uppercase tracking-wider mt-1">Detailing Shift</span>
              </div>
            </div>
          </div>
        </AnimatedContainer>

        {loadingTasks ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-8 h-8 text-neon-cyan animate-spin" />
            <p className="text-xs text-gray-500 font-light">Loading technician checklists...</p>
          </div>
        ) : (
          <>
            {/* Overview Stats */}
            <AnimatedContainer type="scale" delay={0.12} className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <GlassCard interactive={false} className="border border-white/[0.04] p-6 space-y-2 bg-white/[0.01]">
                <ClipboardList className="w-5 h-5 text-neon-cyan" />
                <h4 className="text-2xl font-black text-white font-mono leading-none">{tasks.length}</h4>
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Assigned detailing Tasks</span>
              </GlassCard>

              <GlassCard interactive={false} className="border border-white/[0.04] p-6 space-y-2 bg-white/[0.01]">
                <Sparkles className="w-5 h-5 text-neon-purple animate-pulse" />
                <h4 className="text-2xl font-black text-white font-mono leading-none">{activeCount}</h4>
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Pending assignments</span>
              </GlassCard>

              <GlassCard interactive={false} className="border border-white/[0.04] p-6 space-y-2 bg-white/[0.01]">
                <UserCheck className="w-5 h-5 text-neon-pink" />
                <h4 className="text-2xl font-black text-white font-mono leading-none">
                  {completionPercentage}%
                </h4>
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Shift completion score</span>
              </GlassCard>
            </AnimatedContainer>

            {/* Task progress indicators */}
            <AnimatedContainer type="slide-up" delay={0.15}>
              <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6 space-y-4">
                <div className="flex items-center justify-between text-[10px] text-gray-500 font-bold font-mono uppercase">
                  <span className="flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5 text-neon-cyan" />
                    Shift Target Status
                  </span>
                  <span className="text-white">{completionPercentage}% Completed ({tasks.length - activeCount} of {tasks.length})</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white/[0.02] border border-white/[0.04] overflow-hidden relative shadow-inner">
                  <div
                    style={{ width: `${completionPercentage}%` }}
                    className="h-full bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink rounded-full transition-all duration-700 ease-out"
                  />
                </div>
              </GlassCard>
            </AnimatedContainer>

            {/* Technician Checklist Tasks */}
            <AnimatedContainer type="slide-up" delay={0.18}>
              <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-8 space-y-6">
                <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-1.5 border-b border-white/[0.04] pb-4">
                  <ClipboardList className="w-4.5 h-4.5 text-neon-cyan" />
                  Active Detailing Checksheet
                </h3>

                <div className="space-y-3">
                  {tasks.map((task) => (
                    <div 
                      key={task.id} 
                      onClick={() => handleToggleTask(task.id, task.completed)}
                      className={`p-4 rounded-2xl border transition-all duration-300 flex items-start gap-4 cursor-pointer select-none text-left ${
                        task.completed 
                          ? "border-emerald-500/10 bg-emerald-950/5 opacity-55 hover:opacity-75"
                          : "border-white/[0.04] bg-black/40 hover:bg-white/[0.02]"
                      }`}
                    >
                      {/* Checkbox Indicator */}
                      <div className="mt-0.5 shrink-0 text-neon-cyan transition-transform active:scale-90">
                        {task.completed ? (
                          <span className="w-5 h-5 flex items-center justify-center rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold text-xs">✓</span>
                        ) : (
                          <span className="w-5 h-5 flex items-center justify-center rounded border border-gray-600 hover:border-white transition-colors" />
                        )}
                      </div>

                      <div className="space-y-2 flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                          <h4 className={`text-sm font-bold text-white leading-none ${task.completed ? "line-through text-gray-500" : ""}`}>
                            {task.serviceName}
                          </h4>
                          <span className="flex items-center gap-1 text-[9px] text-neon-cyan font-bold font-mono uppercase">
                            <CalendarDays className="w-3.5 h-3.5 text-neon-cyan" />
                            {task.date} at {task.time}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[10px] text-gray-500 font-medium">
                          <span>Client: <span className="font-semibold text-gray-400">{task.customerName}</span></span>
                          <span>Ref: <span className="font-mono text-neon-purple font-bold">{task.id.toUpperCase()}</span></span>
                          {task.status === "in-progress" && (
                            <span className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-neon-cyan border border-cyan-500/20 text-[8px] font-black uppercase animate-pulse">
                              In Progress
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {tasks.length === 0 && (
                    <div className="text-center py-6">
                      <p className="text-xs text-gray-500 font-light">No assigned detailing checksheets in the queue.</p>
                    </div>
                  )}
                </div>

              </GlassCard>
            </AnimatedContainer>
          </>
        )}

        {/* Floating Scan QR Scanner modal */}
        <ScanningModal
          isOpen={isScanOpen}
          onClose={() => setIsScanOpen(false)}
          onScanSuccess={fetchStaffTasks}
        />

      </div>
    </ProtectedRoute>
  );
}
