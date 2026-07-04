export type UserRole = "consumer" | "pro";

export interface MockUser {
  name: string;
  email: string;
  role: UserRole;
}

const STORAGE_KEY = "dermiq_mock_user";

export function saveMockUser(user: MockUser) {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  }
}

export function getMockUser(): MockUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as MockUser;
  } catch {
    return null;
  }
}

export function clearMockUser() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function getDashboardPath(role: UserRole) {
  return role === "pro" ? "/pro/dashboard" : "/dashboard";
}
