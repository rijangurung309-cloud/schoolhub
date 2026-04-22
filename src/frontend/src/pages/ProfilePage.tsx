import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogOut, Shield, User } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../hooks/use-auth";
import { useSaveCallerUserProfile } from "../hooks/use-auth";
import { SchoolRole } from "../types";

const roleColors: Record<string, string> = {
  [SchoolRole.admin]: "bg-primary/10 text-primary border-primary/20",
  [SchoolRole.teacher]:
    "bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-900/40 dark:text-teal-300",
  [SchoolRole.student]:
    "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300",
  [SchoolRole.parent]:
    "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/40 dark:text-purple-300",
};

export default function ProfilePage() {
  const { userProfile, logout } = useAuth();
  const { save } = useSaveCallerUserProfile();
  const [name, setName] = useState(userProfile?.name ?? "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!userProfile) return;
    setSaving(true);
    try {
      await save({ name, role: userProfile.role });
      toast.success("Profile updated");
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 sm:p-6" data-ocid="profile.page">
      <div className="max-w-lg mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Profile
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage your account settings
          </p>
        </div>

        {/* Avatar + role */}
        <div className="rounded-xl border border-border bg-card p-6 flex items-center gap-5">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <User className="h-7 w-7 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="font-display font-semibold text-foreground text-lg truncate">
              {userProfile?.name || "Unnamed User"}
            </p>
            {userProfile?.role && (
              <span
                className={`inline-flex items-center gap-1.5 mt-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${roleColors[userProfile.role] ?? "bg-muted text-muted-foreground"}`}
              >
                <Shield className="h-3 w-3" />
                {userProfile.role.charAt(0).toUpperCase() +
                  userProfile.role.slice(1)}
              </span>
            )}
          </div>
        </div>

        {/* Edit name */}
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
          <h2 className="font-display font-semibold text-foreground">
            Edit Profile
          </h2>
          <div className="space-y-1.5">
            <Label htmlFor="profile-name">Display Name</Label>
            <Input
              id="profile-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              data-ocid="profile.name.input"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Role</Label>
            <Input
              value={userProfile?.role ?? ""}
              disabled
              className="opacity-60"
            />
            <p className="text-xs text-muted-foreground">
              Role is assigned by administrators and cannot be changed here.
            </p>
          </div>
          <Button
            onClick={handleSave}
            disabled={saving || !name.trim()}
            data-ocid="profile.save_button"
          >
            {saving ? "Saving…" : "Save Changes"}
          </Button>
        </div>

        {/* Sign out */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="font-display font-semibold text-foreground mb-3">
            Account
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            Sign out of your account on this device.
          </p>
          <Button
            variant="outline"
            onClick={logout}
            className="text-destructive border-destructive/30 hover:bg-destructive/10"
            data-ocid="profile.logout_button"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}
