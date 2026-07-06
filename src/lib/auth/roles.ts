import type { Role } from "@/lib/types";

export const customerRoles: Role[] = ["CUSTOMER", "ADMIN", "MANAGER", "STAFF", "KITCHEN"];
export const adminRoles: Role[] = ["ADMIN", "MANAGER"];
export const kitchenRoles: Role[] = ["KITCHEN", "ADMIN", "MANAGER"];

const roleMap: Record<string, Role> = {
  customer: "CUSTOMER",
  diner: "CUSTOMER",
  kitchen: "KITCHEN",
  kitchen_staff: "KITCHEN",
  staff: "STAFF",
  waiter: "STAFF",
  manager: "MANAGER",
  admin: "ADMIN",
  owner: "ADMIN",
  CUSTOMER: "CUSTOMER",
  KITCHEN: "KITCHEN",
  STAFF: "STAFF",
  MANAGER: "MANAGER",
  ADMIN: "ADMIN",
};

export function normalizeRole(value: unknown, fallback: Role = "CUSTOMER"): Role {
  if (typeof value !== "string") return fallback;
  return roleMap[value] ?? roleMap[value.toLowerCase()] ?? fallback;
}

export function roleHome(role: Role) {
  if (role === "ADMIN" || role === "MANAGER") return "/admin";
  if (role === "KITCHEN") return "/kitchen";
  return "/account";
}

export function isRoleAllowed(role: Role, allowedRoles: Role[]) {
  return allowedRoles.includes(role);
}
