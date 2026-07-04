"use client";

import { User, Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/lib/mock-auth";

const roles: {
  value: UserRole;
  label: string;
  description: string;
  icon: typeof User;
}[] = [
  {
    value: "consumer",
    label: "Consumer",
    description: "Personal styling, skincare, and wardrobe advice",
    icon: User,
  },
  {
    value: "pro",
    label: "Professional",
    description: "Salon, dermatologist, or stylist managing clients",
    icon: Briefcase,
  },
];

interface RolePickerProps {
  value: UserRole;
  onChange: (role: UserRole) => void;
}

export function RolePicker({ value, onChange }: RolePickerProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {roles.map((role) => (
        <button
          key={role.value}
          type="button"
          onClick={() => onChange(role.value)}
          className={cn(
            "flex flex-col items-start rounded-xl border p-4 text-left transition-all",
            value === role.value
              ? "border-teal bg-teal/5 ring-2 ring-teal"
              : "border-slate-200 bg-white hover:border-teal/30 hover:bg-lavender/20"
          )}
        >
          <div
            className={cn(
              "mb-3 flex h-10 w-10 items-center justify-center rounded-lg",
              value === role.value ? "bg-teal text-white" : "bg-lavender text-teal"
            )}
          >
            <role.icon className="h-5 w-5" />
          </div>
          <span className="font-semibold text-slate">{role.label}</span>
          <span className="mt-1 text-xs text-slate-muted">
            {role.description}
          </span>
        </button>
      ))}
    </div>
  );
}
