import { useState } from "react";
import AdminCrudPage from "../components/AdminCrudPage";
import StaffAssignmentsTab from "./StaffAssignmentsTab";
import { adminApi } from "../api";

const USER_ROLES = ["CUSTOMER", "ADMIN", "STAFF", "BUSCOMPANY"];

export default function UserManagement() {
  const [activeTab, setActiveTab] = useState("users");
  const [updatingRoleId, setUpdatingRoleId] = useState(null);

  async function handleRoleChange(item, role, setItems) {
    if (!USER_ROLES.includes(role) || role === item.role) return;

    try {
      setUpdatingRoleId(item.id);
      const updated = await adminApi.users.updateRole(item.id, role);
      setItems((current) =>
        current.map((value) =>
          value.id === item.id ? { ...value, ...updated } : value
        )
      );
    } catch (error) {
      setItems((current) =>
        current.map((value) =>
          value.id === item.id ? { ...value, role: item.role } : value
        )
      );
      window.alert(error.message || "Không thể cập nhật vai trò.");
    } finally {
      setUpdatingRoleId(null);
    }
  }

  return (
    <div className="admin-user-management">
      <div className="admin-tabs" role="tablist" aria-label="Quản lý người dùng">
        <button
          type="button"
          role="tab"
          id="users-tab"
          aria-selected={activeTab === "users"}
          aria-controls="users-panel"
          className={activeTab === "users" ? "active" : ""}
          onClick={() => setActiveTab("users")}
        >
          Người dùng
        </button>
        <button
          type="button"
          role="tab"
          id="staff-tab"
          aria-selected={activeTab === "staff"}
          aria-controls="staff-panel"
          className={activeTab === "staff" ? "active" : ""}
          onClick={() => setActiveTab("staff")}
        >
          Phân nhân viên
        </button>
      </div>
      {activeTab === "users" ? (
        <div role="tabpanel" id="users-panel" aria-labelledby="users-tab">
          <AdminCrudPage
            title="Quản lý người dùng"
            description="Quản lý tài khoản, thông tin liên hệ và phân quyền người dùng."
            resource={adminApi.users}
            searchFields={["username", "email", "phone", "role"]}
            fields={[
              { name: "username", label: "Tên người dùng", required: true },
              { name: "email", label: "Email", type: "email", required: true },
              {
                name: "password",
                label: "Mật khẩu mới (để trống nếu không đổi)",
                type: "password",
                requiredOnCreate: true,
                minLength: 8,
                maxLength: 72,
              },
              { name: "phone", label: "Số điện thoại", placeholder: "0912345678" },
              {
                name: "role",
                label: "Vai trò",
                required: true,
                defaultValue: "CUSTOMER",
                options: ["CUSTOMER", "ADMIN", "STAFF", "BUSCOMPANY"],
              },
            ]}
            columns={[
              { key: "id", label: "ID" },
              { key: "username", label: "Tên người dùng" },
              { key: "email", label: "Email" },
              { key: "phone", label: "Điện thoại" },
              { key: "role", label: "Vai trò" },
              {
                key: "emailVerified",
                label: "Email",
                render: (item) => (
                  <span className={`admin-status ${item.emailVerified ? "" : "inactive"}`}>
                    {item.emailVerified ? "Đã xác thực" : "Chưa xác thực"}
                  </span>
                ),
              },
            ]}
            transformPayload={(form, mode) =>
              mode === "create"
                ? {
                    username: form.username,
                    email: form.email,
                    password: form.password,
                    phone: form.phone.trim() || null,
                    role: form.role,
                  }
                : {
                    username: form.username,
                    email: form.email,
                    phone: form.phone.trim() || null,
                    ...(form.password ? { password: form.password } : {}),
                  }
            }
            extraActions={(item, setItems) => (
              <select
                className="admin-role-select"
                value={item.role}
                aria-label={`Vai trò của ${item.username}`}
                disabled={updatingRoleId === item.id}
                onChange={(event) =>
                  handleRoleChange(item, event.target.value, setItems)
                }
              >
                {USER_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            )}
          />
        </div>
      ) : (
        <div role="tabpanel" id="staff-panel" aria-labelledby="staff-tab">
          <StaffAssignmentsTab />
        </div>
      )}
    </div>
  );
}
