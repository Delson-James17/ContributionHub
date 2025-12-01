import { api } from "./axiosClient";

export interface RolePermission {
  id: string;
  role: string; // "manager" | "contributor" | "admin"
  permission: string; 
  allowed: boolean;
}

export interface RoleWithPermissions {
  role: string;
  permissions: { name: string; allowed: boolean }[];
}

export const adminApi = {
  getRoles: () => api.get<RoleWithPermissions[]>("/admin/roles"),
  updateRolePermissions: (role: string, permissions: string[]) =>
    api.post(`/admin/roles/${role}/permissions`, { permissions }),
};
