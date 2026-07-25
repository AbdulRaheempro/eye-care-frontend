"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslation } from "@/context/LanguageContext";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useAuth } from "@/hooks/useAuth";
import { 
  Camera, 
  ShieldCheck, 
  FileCheck, 
  MessageSquare, 
  Globe2, 
  Users,
  Activity,
  ArrowRight,
  TrendingUp,
  Award,
  Stethoscope,
  User as UserIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function Home() {
  const { t, language } = useTranslation();
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);
  const isRTL = language === "ur";

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const features = [
    {
      title: t("landing.feature1Title"),
      description: t("landing.feature1Description"),
      icon: Camera,
      color: "text-primary bg-primary/10",
    },
    {
      title: t("landing.feature2Title"),
      description: t("landing.feature2Description"),
      icon: Activity,
      color: "text-secondary bg-secondary/10",
    },
    {
      title: t("landing.feature3Title"),
      description: t("landing.feature3Description"),
      icon: ShieldCheck,
      color: "text-accent bg-accent/10",
    },
    {
      title: t("landing.feature4Title"),
      description: t("landing.feature4Description"),
      icon: MessageSquare,
      color: "text-primary bg-primary/10",
    },
    {
      title: t("landing.feature5Title"),
      description: t("landing.feature5Description"),
      icon: Globe2,
      color: "text-secondary bg-secondary/10",
    },
    {
      title: t("landing.feature6Title"),
      description: t("landing.feature6Description"),
      icon: FileCheck,
      color: "text-accent bg-accent/10",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen gradient-mesh-dark">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-20 lg:py-32 overflow-hidden">
          <div className="container px-4 mx-auto md:px-6 relative z-10">
            <div className={cn(
              "grid gap-12 lg:grid-cols-2 lg:gap-8 items-center",
              isRTL && "lg:grid-flow-row-reverse"
            )}>
              {/* Left Column: Text */}
              <motion.div
                initial={{ opacity: 0, x: isRTL ? 50 : -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                className={cn(
                  "flex flex-col space-y-6 text-center lg:text-left",
                  isRTL && "lg:text-right"
                )}
              >
                <div className={cn(
                  "inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-semibold w-fit self-center lg:self-start",
                  isRTL && "lg:self-end"
                )}>
                  <Activity className="h-4 w-4 animate-pulse" />
                  <span>{t("common.tagline")}</span>
                </div>

                <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl leading-[1.1]">
                  {t("landing.heroTitle")}{" "}
                  <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent block sm:inline">
                    {t("landing.heroTitleHighlight")}
                  </span>
                </h1>

                <p className="text-lg text-muted-foreground max-w-[600px] mx-auto lg:mx-0">
                  {t("landing.heroDescription")}
                </p>

                <div className={cn(
                  "flex flex-col sm:flex-row gap-4 justify-center lg:justify-start",
                  isRTL && "lg:justify-end"
                )}>
                  {!user ? (
                    <>
                      <Button asChild size="lg" className="gradient-primary text-white font-semibold shadow-lg shadow-primary/25 h-12 px-6">
                        <Link href="/login?portal=patient" className="flex items-center gap-2">
                          <UserIcon className="h-5 w-5" />
                          <span>Patient Portal</span>
                          <ArrowRight className={cn("h-4 w-4", isRTL && "rotate-180")} />
                        </Link>
                      </Button>
                      <Button asChild variant="outline" size="lg" className="glass border-primary/40 bg-primary/5 text-primary hover:bg-primary/15 font-semibold h-12 px-6">
                        <Link href="/login?portal=doctor" className="flex items-center gap-2">
                          <Stethoscope className="h-5 w-5 text-primary" />
                          <span>Doctor Portal</span>
                        </Link>
                      </Button>
                    </>
                  ) : (
                    <Button asChild size="lg" className="gradient-primary text-white font-semibold shadow-lg shadow-primary/25 h-12 px-6">
                      <Link href={user.role === "doctor" ? "/doctor" : user.role === "admin" ? "/admin" : "/dashboard"} className="flex items-center gap-2">
                        <span>Go to {user.role === "doctor" ? "Doctor Portal" : user.role === "admin" ? "Admin Portal" : "Patient Dashboard"}</span>
                        <ArrowRight className={cn("h-4 w-4", isRTL && "rotate-180")} />
                      </Link>
                    </Button>
                  )}
                </div>
              </motion.div>

              {/* Right Column: Visual Eye Graphic */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="flex items-center justify-center"
              >
                <div className="relative w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] rounded-full bg-primary/10 flex items-center justify-center pulse-glow">
                  {/* Outer Rings */}
                  <div className="absolute inset-4 rounded-full border border-primary/25 border-dashed animate-[spin_20s_linear_infinite]" />
                  <div className="absolute inset-12 rounded-full border border-secondary/30 border-dashed animate-[spin_15s_linear_infinite_reverse]" />
                  
                  {/* Eye SVG Graphic */}
                  <svg
                    viewBox="0 0 100 100"
                    className="w-48 h-48 sm:w-64 sm:h-64 text-primary floating"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <linearGradient id="eyeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#3B82F6" />
                        <stop offset="50%" stopColor="#8B5CF6" />
                        <stop offset="100%" stopColor="#EC4899" />
                      </linearGradient>
                      <linearGradient id="irisGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#06B6D4" />
                        <stop offset="100%" stopColor="#3B82F6" />
                      </linearGradient>
                    </defs>
                    {/* Outer Sclera */}
                    <path
                      d="M10,50 C25,20 75,20 90,50 C75,80 25,80 10,50 Z"
                      stroke="url(#eyeGrad)"
                      strokeWidth="3"
                      fill="rgba(59, 130, 246, 0.05)"
                    />
                    {/* Eye Iris */}
                    <circle
                      cx="50"
                      cy="50"
                      r="20"
                      fill="url(#irisGrad)"
                      className="eye-iris"
                    />
                    {/* Pupil */}
                    <circle
                      cx="50"
                      cy="50"
                      r="9"
                      fill="#020617"
                      className="eye-iris"
                    />
                    {/* Reflection */}
                    <circle
                      cx="46"
                      cy="46"
                      r="2.5"
                      fill="#ffffff"
                      opacity="0.8"
                      className="eye-iris"
                    />
                    {/* Retinal Scanning Lines */}
                    <path
                      d="M15,50 L85,50"
                      stroke="#EF4444"
                      strokeWidth="1.5"
                      strokeDasharray="4 2"
                      opacity="0.8"
                    />
                  </svg>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Dedicated Portal Selection Section */}
        <section className="py-16 border-t border-border/20 bg-gradient-to-b from-background via-muted/10 to-background relative z-10">
          <div className="container px-4 mx-auto md:px-6">
            <div className="text-center max-w-[700px] mx-auto space-y-3 mb-12">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-semibold">
                <Stethoscope className="h-3.5 w-3.5" />
                <span>Dual Medical Ecosystem</span>
              </div>
              <h2 className="text-3xl font-extrabold sm:text-4xl tracking-tight">
                Select Your Access Portal
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base">
                Whether you are seeking instant retinal screening or clinical verification, our dedicated portals keep patient workflows and doctor diagnostics seamlessly connected.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto">
              {/* Patient Portal Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <Card className="glass border-border/40 shadow-xl card-hover h-full flex flex-col relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary to-secondary" />
                  <CardContent className="p-8 flex flex-col flex-1 space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="p-4 rounded-2xl bg-primary/10 text-primary shrink-0">
                        <UserIcon className="h-8 w-8" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold">Patient Portal</h3>
                        <p className="text-xs text-muted-foreground">For Patients & General Users</p>
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                      Upload retinal fundus images, receive real-time multi-disease AI diagnosis, generate comprehensive clinical reports, and forward records directly to ophthalmology specialists for clinical validation.
                    </p>

                    <div className="pt-4 border-t border-border/20 flex flex-col sm:flex-row gap-3">
                      <Button asChild className="gradient-primary text-white font-semibold flex-1 h-11">
                        <Link href="/login?portal=patient">
                          <span>Patient Login</span>
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                      <Button asChild variant="outline" className="glass font-semibold flex-1 h-11">
                        <Link href="/register?portal=patient">Register Account</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Doctor Portal Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.15 }}
              >
                <Card className="glass border-primary/30 bg-primary/[0.03] shadow-xl card-hover h-full flex flex-col relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-secondary via-primary to-accent" />
                  <CardContent className="p-8 flex flex-col flex-1 space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="p-4 rounded-2xl bg-secondary/15 text-secondary shrink-0">
                        <Stethoscope className="h-8 w-8" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold">Doctor / Specialist Portal</h3>
                        <p className="text-xs text-muted-foreground">For Ophthalmologists & Medical Specialists</p>
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                      Access your dedicated clinical queue to review AI diagnostic screenings forwarded by patients. Inspect fundus imagery, verify disease classifications, and attach official medical verification notes.
                    </p>

                    <div className="pt-4 border-t border-border/20 flex flex-col sm:flex-row gap-3">
                      <Button asChild className="bg-primary hover:bg-primary/90 text-white font-semibold flex-1 h-11 shadow-lg shadow-primary/20">
                        <Link href="/login?portal=doctor">
                          <span>Doctor Login</span>
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                      <Button asChild variant="outline" className="border-primary/40 text-primary hover:bg-primary/10 font-semibold flex-1 h-11">
                        <Link href="/register?portal=doctor">Specialist Signup</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Feature Cards Grid */}
        <section className="py-20 border-t border-border/20 bg-muted/20">
          <div className="container px-4 mx-auto md:px-6">
            <div className="text-center max-w-[800px] mx-auto space-y-4 mb-16">
              <h2 className="text-3xl font-extrabold sm:text-4xl">
                {t("landing.feature1Title")}
              </h2>
              <p className="text-muted-foreground">
                {t("landing.heroDescription")}
              </p>
            </div>

            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                >
                  <Card className="glass card-hover border-border/30 h-full">
                    <CardContent className="p-6 flex flex-col space-y-4 h-full">
                      <div className={cn("p-3 rounded-lg w-fit", feature.color)}>
                        <feature.icon className="h-6 w-6" />
                      </div>
                      <h3 className={cn("text-xl font-bold", isRTL && "text-right")}>
                        {feature.title}
                      </h3>
                      <p className={cn("text-muted-foreground text-sm flex-1 leading-relaxed", isRTL && "text-right")}>
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Statistics Section */}
        <section className="py-20 border-t border-border/20">
          <div className="container px-4 mx-auto md:px-6">
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 text-center">
              <div className="space-y-2">
                <p className="text-4xl font-extrabold text-primary">350+</p>
                <p className="text-sm font-medium text-muted-foreground">{t("landing.statsScans")}</p>
              </div>
              <div className="space-y-2">
                <p className="text-4xl font-extrabold text-secondary">92.4%</p>
                <p className="text-sm font-medium text-muted-foreground">{t("landing.statsAccuracy")}</p>
              </div>
              <div className="space-y-2">
                <p className="text-4xl font-extrabold text-accent">5+</p>
                <p className="text-sm font-medium text-muted-foreground">{t("landing.statsDoctors")}</p>
              </div>
              <div className="space-y-2">
                <p className="text-4xl font-extrabold text-primary">150+</p>
                <p className="text-sm font-medium text-muted-foreground">{t("landing.statsUsers")}</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 border-t border-border/20 bg-primary/5">
          <div className="container px-4 mx-auto md:px-6">
            <div className="glass max-w-4xl mx-auto rounded-3xl p-8 md:p-12 text-center flex flex-col items-center space-y-6 animated-gradient text-white">
              <h2 className="text-3xl font-extrabold sm:text-4xl">
                {t("landing.ctaTitle")}
              </h2>
              <p className="max-w-[600px] text-white/80 leading-relaxed text-base">
                {t("landing.ctaDescription")}
              </p>
              <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 font-bold px-8 h-12 shadow-xl shadow-black/10">
                <Link href="/register">{t("landing.ctaButton")}</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
