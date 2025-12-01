import { useEffect, useState, useCallback } from "react";
import type { ChangeEvent } from "react";
import { adminApi } from "../../api/adminApi";
import type { RoleWithPermissions } from "../../api/adminApi";

const AdminSettingsPage = () => {
  const [roles, setRoles] = useState<RoleWithPermissions[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadRoles = useCallback(async () => {
    try {
      const res = await adminApi.getRoles();
      setRoles(res.data);
    } catch (err) {
      console.error("Failed to load roles:", err);

      // fallback demo data (delete once backend ready)
      setRoles([
        {
          role: "manager",
          permissions: [
            { name: "create_project", allowed: true },
            { name: "update_progress", allowed: true },
            { name: "approve_project", allowed: false },
          ],
        },
        {
          role: "contributor",
          permissions: [
            { name: "approve_project", allowed: true },
            { name: "view_wallet", allowed: true },
            { name: "create_project", allowed: false },
          ],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  const togglePermission = (
    roleIndex: number,
    permIndex: number,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const updated = [...roles];
    updated[roleIndex].permissions[permIndex].allowed = e.target.checked;
    setRoles(updated);
  };

  const save = async (role: RoleWithPermissions) => {
    setSaving(true);
    try {
      const allowedPermissions = role.permissions
        .filter((p) => p.allowed)
        .map((p) => p.name);

      await adminApi.updateRolePermissions(role.role, allowedPermissions);

      alert("Permissions updated successfully!");
    } catch {
      alert("Failed to save permissions.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-center mt-5">Loading...</p>;

  return (
    <div className="container mt-4" style={{ maxWidth: "900px" }}>
      <h2 className="mb-4">Admin Settings – Roles & Permissions</h2>

      {roles.map((role, rIndex) => (
        <div key={role.role} className="card p-4 shadow-sm mb-4">
          <h4 className="mb-3 text-capitalize">{role.role}</h4>

          <table className="table table-bordered">
            <thead className="table-light">
              <tr>
                <th>Permission</th>
                <th className="text-center">Allowed</th>
              </tr>
            </thead>
            <tbody>
              {role.permissions.map((p, pIndex) => (
                <tr key={p.name}>
                  <td className="text-capitalize">
                    {p.name.replace("_", " ")}
                  </td>
                  <td className="text-center">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={p.allowed}
                      onChange={(e) =>
                        togglePermission(rIndex, pIndex, e)
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <button
            className="btn btn-primary"
            disabled={saving}
            onClick={() => save(role)}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      ))}
    </div>
  );
};

export default AdminSettingsPage;
