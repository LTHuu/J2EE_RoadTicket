import { useEffect, useMemo, useState } from "react";
import { adminApi } from "../api";

const POSITIONS = [
  { value: "DRIVER", label: "Tài xế" },
  { value: "BUS_ASSISTANT", label: "Nhân viên phụ xe" },
  { value: "MANAGER", label: "Quản lý" },
];

const ASSIGNABLE_ROLES = ["STAFF", "BUSCOMPANY"];

function createRows(users, assignments) {
  return users
    .filter((user) => ASSIGNABLE_ROLES.includes(user.role))
    .flatMap((user) => {
      const staffAssignments = assignments.filter(
        (assignment) => assignment.userId === user.id,
      );
      if (staffAssignments.length === 0) {
        return [{ ...user, assigned: false }];
      }
      return staffAssignments.map((assignment) => ({
        ...assignment,
        role: user.role,
        email: user.email,
        phone: user.phone,
        assigned: true,
      }));
    });
}

export default function StaffAssignmentsTab() {
  const [staff, setStaff] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({
    userId: "",
    busCompanyId: "",
    position: "DRIVER",
    active: true,
  });

  async function loadData() {
    try {
      setLoading(true);
      setError("");
      const [users, assignments, busCompanies] = await Promise.all([
        adminApi.users.list(),
        adminApi.userCompanies.list(),
        adminApi.companies.list(),
      ]);
      const assignableUsers = users.filter((user) =>
        ASSIGNABLE_ROLES.includes(user.role),
      );
      setStaff(assignableUsers);
      setCompanies(busCompanies);
      setRows(createRows(assignableUsers, assignments));
    } catch (loadError) {
      setError(loadError.message || "Không thể tải dữ liệu phân công.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredRows = useMemo(() => {
    const search = keyword.trim().toLowerCase();
    if (!search) return rows;
    return rows.filter((row) =>
      [
        row.username,
        row.email,
        row.phone,
        row.busCompanyName,
        row.position,
      ]
        .some((value) => String(value ?? "").toLowerCase().includes(search)),
    );
  }, [keyword, rows]);

  function openModal(row = null) {
    const userId = row?.userId ?? row?.id ?? "";
    const isAssigned = Boolean(row?.assigned);
    setForm({
      userId,
      busCompanyId: row?.busCompanyId ?? "",
      position: row?.position ?? "DRIVER",
      active: row?.active ?? true,
    });
    setModal(
      isAssigned
        ? row
        : { assigned: false, fixedUserId: row ? userId : null },
    );
    setError("");
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      setSubmitting(true);
      setError("");
      const payload = {
        userId: Number(form.userId),
        busCompanyId: Number(form.busCompanyId),
        position: form.position,
        active: form.active,
      };
      if (modal.assigned) {
        await adminApi.userCompanies.update(modal.id, payload);
      } else {
        await adminApi.userCompanies.create(payload);
      }
      setModal(null);
      await loadData();
    } catch (saveError) {
      setError(saveError.message || "Không thể lưu phân công.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(row) {
    if (!window.confirm(`Xóa phân công của "${row.username}"?`)) return;
    try {
      setError("");
      await adminApi.userCompanies.delete(row.id);
      await loadData();
    } catch (deleteError) {
      setError(deleteError.message || "Không thể xóa phân công.");
    }
  }

  return (
    <section className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Phân nhân viên</h1>
          <p>Phân công tài khoản STAFF hoặc BUSCOMPANY vào nhà xe và quản lý vị trí công việc.</p>
        </div>
        <button
          type="button"
          className="admin-primary-btn"
          onClick={() => openModal()}
          disabled={staff.length === 0 || companies.length === 0}
        >
          + Thêm phân công
        </button>
      </div>
      <div className="admin-toolbar">
        <input
          type="text"
          placeholder="Tìm nhân viên, email hoặc nhà xe..."
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
        />
        <button
          type="button"
          className="admin-refresh-btn"
          onClick={loadData}
          disabled={loading}
        >
          Làm mới
        </button>
      </div>
      <div className="admin-content">
        {loading ? (
          <div className="admin-message">Đang tải dữ liệu...</div>
        ) : error && rows.length === 0 ? (
          <div className="admin-error">
            <p>{error}</p>
            <button type="button" onClick={loadData}>Thử lại</button>
          </div>
        ) : (
          <>
            {error && <div className="admin-inline-error">{error}</div>}
            <div className="admin-result-count">
              Hiển thị {filteredRows.length} / {rows.length} nhân viên và phân công
            </div>
            {filteredRows.length === 0 ? (
              <div className="admin-empty">Không có tài khoản STAFF hoặc BUSCOMPANY phù hợp.</div>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Nhân viên</th>
                      <th>Loại tài khoản</th>
                      <th>Email</th>
                      <th>Nhà xe</th>
                      <th>Vị trí</th>
                      <th>Trạng thái</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((row) => (
                      <tr key={row.assigned ? `assignment-${row.id}` : `staff-${row.id}`}>
                        <td>{row.username}</td>
                        <td>{row.role === "BUSCOMPANY" ? "Tài khoản nhà xe" : "Nhân viên"}</td>
                        <td>{row.email || "-"}</td>
                        <td>{row.assigned ? row.busCompanyName : "Chưa phân công"}</td>
                        <td>
                          {row.assigned
                            ? POSITIONS.find((position) => position.value === row.position)?.label ?? row.position
                            : "-"}
                        </td>
                        <td>
                          {row.assigned ? (
                            <span className={`admin-status ${row.active ? "" : "inactive"}`}>
                              {row.active ? "Đang hoạt động" : "Tạm dừng"}
                            </span>
                          ) : (
                            <span className="admin-status inactive">Chưa phân công</span>
                          )}
                        </td>
                        <td>
                          <div className="admin-actions">
                            <button
                              type="button"
                              className="admin-action-btn edit"
                              onClick={() => openModal(row)}
                            >
                              {row.assigned ? "Sửa" : "Phân công"}
                            </button>
                            {row.assigned && (
                              <button
                                type="button"
                                className="admin-action-btn delete"
                                onClick={() => handleDelete(row)}
                              >
                                Xóa
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
      {modal && (
        <div
          className="admin-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !submitting) setModal(null);
          }}
        >
          <form className="admin-modal" onSubmit={handleSubmit}>
            <div className="admin-modal-header">
              <div>
                <span className="admin-modal-eyebrow">
                  {modal.assigned ? "CẬP NHẬT" : "PHÂN CÔNG"}
                </span>
                <h2>{modal.assigned ? "Sửa phân công" : "Phân công nhân viên"}</h2>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                aria-label="Đóng"
                onClick={() => !submitting && setModal(null)}
              >
                &times;
              </button>
            </div>
            <div className="admin-modal-body">
              {error && <div className="admin-modal-error">{error}</div>}
              <div className="admin-form-grid">
                <label className="admin-form-field">
                  <span>Tài khoản STAFF hoặc BUSCOMPANY</span>
                  <select
                    name="userId"
                    value={form.userId}
                    onChange={handleChange}
                    required
                    disabled={Boolean(modal.fixedUserId)}
                  >
                    <option value="">-- Chọn nhân viên --</option>
                    {staff.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.username} · {user.role === "BUSCOMPANY" ? "Tài khoản nhà xe" : "Nhân viên"}{user.email ? ` (${user.email})` : ""}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="admin-form-field">
                  <span>Nhà xe</span>
                  <select
                    name="busCompanyId"
                    value={form.busCompanyId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">-- Chọn nhà xe --</option>
                    {companies.map((company) => (
                      <option key={company.id} value={company.id}>
                        {company.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="admin-form-field">
                  <span>Vị trí công việc</span>
                  <select
                    name="position"
                    value={form.position}
                    onChange={handleChange}
                    required
                  >
                    {POSITIONS.map((position) => (
                      <option key={position.value} value={position.value}>
                        {position.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="admin-form-field admin-checkbox-field">
                  <span>Trạng thái hoạt động</span>
                  <input
                    type="checkbox"
                    name="active"
                    checked={form.active}
                    onChange={handleChange}
                  />
                </label>
              </div>
            </div>
            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => !submitting && setModal(null)}
              >
                Hủy
              </button>
              <button type="submit" className="admin-primary-btn" disabled={submitting}>
                {submitting ? "Đang lưu..." : "Lưu"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
