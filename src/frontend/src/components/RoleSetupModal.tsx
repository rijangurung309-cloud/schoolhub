import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookOpen, GraduationCap, UserCircle, Users } from "lucide-react";
import { useState } from "react";
import { useSaveCallerUserProfile } from "../hooks/use-auth";
import { SchoolRole } from "../types";

const ROLES = [
  {
    value: SchoolRole.admin,
    label: "Administrator",
    description: "Manage the entire school system",
    icon: Users,
    color: "text-primary",
    bg: "bg-primary/10 border-primary/30",
  },
  {
    value: SchoolRole.teacher,
    label: "Teacher",
    description: "Manage marks and attendance",
    icon: BookOpen,
    color: "text-accent",
    bg: "bg-accent/10 border-accent/30",
  },
  {
    value: SchoolRole.student,
    label: "Student",
    description: "View your academic records",
    icon: GraduationCap,
    color: "text-secondary",
    bg: "bg-secondary/10 border-secondary/30",
  },
  {
    value: SchoolRole.parent,
    label: "Parent",
    description: "Monitor your child's progress",
    icon: UserCircle,
    color: "text-muted-foreground",
    bg: "bg-muted border-border",
  },
];

interface RoleSetupModalProps {
  open: boolean;
  onComplete: () => void;
}

export function RoleSetupModal({ open, onComplete }: RoleSetupModalProps) {
  const [name, setName] = useState("");
  const [selectedRole, setSelectedRole] = useState<SchoolRole | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { save } = useSaveCallerUserProfile();

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!selectedRole) {
      setError("Please select your role.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await save({ name: name.trim(), role: selectedRole });
      onComplete();
    } catch {
      setError("Failed to save profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent
        className="sm:max-w-lg"
        data-ocid="role-setup.dialog"
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <GraduationCap className="h-5 w-5 text-primary" />
            </div>
            <DialogTitle className="text-xl font-display font-semibold">
              Welcome to EduTrack
            </DialogTitle>
          </div>
          <DialogDescription className="text-muted-foreground">
            Set up your profile to get started. Tell us your name and select
            your role in the school.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 mt-2">
          {/* Name field */}
          <div className="space-y-1.5">
            <Label htmlFor="setup-name" className="font-medium">
              Your Name
            </Label>
            <Input
              id="setup-name"
              data-ocid="role-setup.name_input"
              placeholder="e.g. Sarah Johnson"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10"
            />
          </div>

          {/* Role selection */}
          <div className="space-y-2">
            <Label className="font-medium">Select Your Role</Label>
            <div className="grid grid-cols-2 gap-2.5">
              {ROLES.map((r) => {
                const Icon = r.icon;
                const isSelected = selectedRole === r.value;
                return (
                  <button
                    type="button"
                    key={r.value}
                    data-ocid={`role-setup.role_${r.value}`}
                    onClick={() => setSelectedRole(r.value)}
                    className={`flex flex-col gap-1.5 p-3 rounded-lg border-2 text-left transition-smooth ${
                      isSelected
                        ? `${r.bg} border-primary`
                        : "bg-card border-border hover:border-muted-foreground/30"
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 ${isSelected ? r.color : "text-muted-foreground"}`}
                    />
                    <span
                      className={`text-sm font-semibold ${isSelected ? "text-foreground" : "text-foreground"}`}
                    >
                      {r.label}
                    </span>
                    <span className="text-xs text-muted-foreground leading-tight">
                      {r.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p
              data-ocid="role-setup.error_state"
              className="text-sm text-destructive"
            >
              {error}
            </p>
          )}

          <Button
            data-ocid="role-setup.submit_button"
            className="w-full"
            onClick={handleSubmit}
            disabled={saving}
          >
            {saving ? "Saving…" : "Complete Setup"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
