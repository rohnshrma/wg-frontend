export type UserRole = "student" | "admin" | "counsellor";

export interface User {
  id: string;
  email: string;
  role: UserRole;
  name?: string;
  isActive?: boolean;
  isEmailVerified?: boolean;
  lastLogin?: string;
  isPaused?: boolean;
  isAdmissionCancelled?: boolean;
  pauseReason?: string;
  pauseCategory?: "fee_payment" | "policy_violation" | "other";
}
