import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { BarChart3, BookOpen, GraduationCap, Shield } from "lucide-react";
import { useEffect } from "react";
import { useAuth } from "../hooks/use-auth";

const FEATURES = [
  {
    icon: BookOpen,
    title: "Student Records",
    desc: "Track marks, grades, and academic progress in real time.",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    desc: "Visualise performance trends with beautiful charts.",
  },
  {
    icon: Shield,
    title: "Role-Based Access",
    desc: "Admins, teachers, students, and parents each see what matters.",
  },
];

export default function LoginPage() {
  const { isAuthenticated, isInitializing, isLoggingIn, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate({ to: "/dashboard" });
    }
  }, [isAuthenticated, navigate]);

  return (
    <div
      className="min-h-screen bg-background flex flex-col"
      data-ocid="login.page"
    >
      {/* Top bar */}
      <header className="h-16 bg-card border-b border-border flex items-center px-6">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <GraduationCap className="h-4.5 w-4.5 text-primary-foreground" />
          </div>
          <span className="text-xl font-display font-bold text-foreground tracking-tight">
            EduTrack
          </span>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-4xl grid md:grid-cols-2 gap-12 items-center">
          {/* Left — branding */}
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
                <GraduationCap className="h-4 w-4" />
                School Management System
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground leading-tight">
                Smarter <span className="text-primary">Education</span>{" "}
                Management
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Track student performance, manage attendance, generate AI
                insights, and export reports — all in one place.
              </p>
            </div>

            {/* Features */}
            <div className="space-y-3.5">
              {FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.title} className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-sm">
                        {f.title}
                      </p>
                      <p className="text-sm text-muted-foreground">{f.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right — login card */}
          <div className="bg-card rounded-2xl border border-border shadow-elevated p-8 space-y-6">
            <div className="space-y-1.5 text-center">
              <div className="flex justify-center mb-4">
                <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <GraduationCap className="h-7 w-7 text-primary" />
                </div>
              </div>
              <h2 className="text-2xl font-display font-bold text-foreground">
                Sign in to EduTrack
              </h2>
              <p className="text-sm text-muted-foreground">
                Use Internet Identity for secure, passwordless authentication.
              </p>
            </div>

            <Button
              data-ocid="login.submit_button"
              className="w-full h-11 font-semibold text-base gap-2"
              onClick={login}
              disabled={isInitializing || isLoggingIn}
            >
              {isInitializing
                ? "Loading…"
                : isLoggingIn
                  ? "Connecting…"
                  : "Sign in with Internet Identity"}
            </Button>

            <div className="text-center space-y-1">
              <p className="text-xs text-muted-foreground">
                Your first login automatically creates your account.
              </p>
              <p className="text-xs text-muted-foreground">
                No password or email required.
              </p>
            </div>

            <div className="pt-2 border-t border-border">
              <p className="text-xs text-center text-muted-foreground">
                By signing in, you agree to our terms. Your data is stored
                securely on-chain.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-muted/40 border-t border-border py-4 px-6 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} EduTrack. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
