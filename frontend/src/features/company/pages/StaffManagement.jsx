import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createTripStaff,
  deleteTripStaff,
  getCompanyStaff,
  getCompanyTrips,
  getCompanyTripStaff,
  getUserCompanyLinks,
  updateTripStaff,
} from "../api";
import "./staff-management.css";

const POSITIONS = [
  { value: "DRIVER", label: "Tài xế" },
  { value: "BUS_ASSISTANT", label: "Phụ xe" },
  { value: "MANAGER", label: "Quản lý" },
];

const POSITION_LABELS = Object.fromEntries(
  POSITIONS.map(({ value, label }) => [value, label])
);

function formatDateTime(value) {
  if (!value) return "Chưa cập nhật";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function AssignmentModal({ assignment, trips, staff, onClose, onSave }) {
  const [tripId, setTripId] = useState(assignment?.tripId ?? "");
  const [userCompanyId, setUserCompanyId] = useState(assignment?.userCompanyId ?? "");
  const [position, setPosition] = useState(assignment?.position ?? "DRIVER");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave({
        tripId: Number(tripId),
        userCompanyId: Number(userCompanyId),
        position,
      });
      onClose();
    } catch (saveError) {
      setError(saveError.message || "Không thể lưu phân công.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="staff-modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !saving) onClose();
    }}>
      <form className="staff-modal" onSubmit={submit}>
        <header className="staff-modal-header">
          <div>
            <p className="staff-eyebrow">{assignment ? "CẬP NHẬT PHÂN CÔNG" : "PHÂN CÔNG NHÂN SỰ"}</p>
            <h2>{assignment ? "Chỉnh sửa phân công" : "Phân công chuyến"}</h2>
          </div>
          <button type="button" className="staff-icon-button" aria-label="Đóng" onClick={onClose}>
            ×
          </button>
        </header>
        <div className="staff-modal-body">
          {error && <p className="staff-alert error" role="alert">{error}</p>}
          <label className="staff-field">
            <span>Chuyến xe</span>
            <select value={tripId} onChange={(event) => setTripId(event.target.value)} required>
              <option value="">Chọn chuyến xe</option>
              {trips.map((trip) => (
                <option key={trip.id} value={trip.id}>
                  {trip.departureLocation} → {trip.arrivalLocation} · {formatDateTime(trip.departureTime)}
                </option>
              ))}
            </select>
          </label>
          <label className="staff-field">
            <span>Nhân viên đang hoạt động</span>
            <select value={userCompanyId} onChange={(event) => setUserCompanyId(event.target.value)} required>
              <option value="">Chọn nhân viên</option>
              {staff.filter((item) => item.active).map((item) => (
                <option key={item.id} value={item.id}>{item.username}</option>
              ))}
              {assignment &&
                !staff.some((item) => item.id === assignment.userCompanyId) && (
                  <option value={assignment.userCompanyId}>{assignment.username} (đã phân công)</option>
                )}
            </select>
          </label>
          <label className="staff-field">
            <span>Nhiệm vụ trên chuyến</span>
            <select value={position} onChange={(event) => setPosition(event.target.value)}>
              {POSITIONS.filter((item) => item.value !== "MANAGER").map((item) => (
                <option key={item.value} value={item.value}>{item.label}</option>
              ))}
            </select>
          </label>
        </div>
        <footer className="staff-modal-footer">
          <button type="button" className="staff-secondary-button" onClick={onClose} disabled={saving}>
            Hủy
          </button>
          <button type="submit" className="staff-primary-button" disabled={saving || !tripId || !userCompanyId}>
            {saving ? "Đang lưu..." : "Lưu phân công"}
          </button>
        </footer>
      </form>
    </div>
  );
}

export default function StaffManagement({ session }) {
  const [company, setCompany] = useState(null);
  const [staff, setStaff] = useState([]);
  const [trips, setTrips] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [activeTab, setActiveTab] = useState("members");
  const [selectedTripId, setSelectedTripId] = useState("");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (!session?.userId) {
        throw new Error("Không xác định được tài khoản đăng nhập. Vui lòng đăng nhập lại.");
      }

      const links = await getUserCompanyLinks();
      const ownCompany = links.find((link) => link.active && link.busCompanyId);
      if (!ownCompany) {
        setCompany(null);
        setStaff([]);
        setTrips([]);
        setAssignments([]);
        throw new Error("Tài khoản chưa được liên kết với nhà xe. Vui lòng liên hệ quản trị viên.");
      }

      setCompany({ id: ownCompany.busCompanyId, name: ownCompany.busCompanyName });
      const [companyStaff, companyTrips, tripAssignments] = await Promise.all([
        getCompanyStaff(),
        getCompanyTrips(ownCompany.busCompanyId),
        getCompanyTripStaff(ownCompany.busCompanyId),
      ]);
      setStaff(companyStaff.filter((member) => member.userRole === "STAFF"));
      setTrips(companyTrips);
      setAssignments(tripAssignments);
      setSelectedTripId((current) =>
        companyTrips.some((trip) => String(trip.id) === String(current))
          ? current
          : String(companyTrips[0]?.id ?? "")
      );
    } catch (loadError) {
      setError(loadError.message || "Không thể tải dữ liệu nhân viên.");
    } finally {
      setLoading(false);
    }
  }, [session?.userId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredStaff = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return staff;
    return staff.filter((member) =>
      [member.username, member.position, member.active ? "đang hoạt động" : "tạm dừng"]
        .some((value) => String(value ?? "").toLowerCase().includes(keyword))
    );
  }, [search, staff]);

  const selectedTripAssignments = assignments.filter(
    (assignment) => String(assignment.tripId) === String(selectedTripId)
  );

  async function saveAssignment(payload) {
    if (modal.assignment) {
      await updateTripStaff(modal.assignment.id, payload);
    } else {
      await createTripStaff(payload);
    }
    await loadData();
  }

  async function removeAssignment(assignment) {
    if (!window.confirm(`Xóa phân công của "${assignment.username}" khỏi chuyến này?`)) return;
    try {
      setError("");
      await deleteTripStaff(assignment.id);
      await loadData();
    } catch (deleteError) {
      setError(deleteError.message || "Không thể xóa phân công.");
    }
  }

  return (
    <section className="staff-page">
      <header className="staff-page-header">
        <div>
          <p className="staff-eyebrow">ĐIỀU HÀNH NHÀ XE</p>
          <h1>Quản lý nhân viên</h1>
          <p>{company?.name || "Xem nhân viên nhà xe và quản lý phân công theo chuyến."}</p>
        </div>
        <button type="button" className="staff-secondary-button" onClick={loadData} disabled={loading}>
          {loading ? "Đang tải..." : "Làm mới"}
        </button>
      </header>

      {error && (
        <div className="staff-alert error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={loadData} disabled={loading}>Thử lại</button>
        </div>
      )}

      {!error && loading ? (
        <div className="staff-state-card">Đang tải dữ liệu nhân viên...</div>
      ) : company ? (
        <>
          <div className="staff-summary-grid">
            <article className="staff-summary-card">
              <span className="staff-summary-icon">👥</span>
              <div><strong>{staff.length}</strong><span>Thành viên nhà xe</span></div>
            </article>
            <article className="staff-summary-card">
              <span className="staff-summary-icon">✓</span>
              <div><strong>{staff.filter((member) => member.active).length}</strong><span>Đang hoạt động</span></div>
            </article>
            <article className="staff-summary-card">
              <span className="staff-summary-icon">🚌</span>
              <div><strong>{trips.length}</strong><span>Chuyến xe</span></div>
            </article>
            <article className="staff-summary-card">
              <span className="staff-summary-icon">↗</span>
              <div><strong>{assignments.length}</strong><span>Lượt phân công</span></div>
            </article>
          </div>

          <div className="staff-tabs" role="tablist" aria-label="Chức năng quản lý nhân viên">
            <button type="button" role="tab" aria-selected={activeTab === "members"} className={activeTab === "members" ? "active" : ""} onClick={() => setActiveTab("members")}>
              Thành viên nhà xe
            </button>
            <button type="button" role="tab" aria-selected={activeTab === "assignments"} className={activeTab === "assignments" ? "active" : ""} onClick={() => setActiveTab("assignments")}>
              Phân công chuyến
            </button>
          </div>

          {activeTab === "members" ? (
            <section className="staff-panel" role="tabpanel">
              <div className="staff-panel-header">
                <div>
                  <h2>Danh sách nhân viên</h2>
                  <p>Danh sách do quản trị viên phân công vào nhà xe. Liên hệ Admin để thay đổi nhân sự.</p>
                </div>
              </div>
              <div className="staff-toolbar">
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm theo tên hoặc vị trí..." aria-label="Tìm nhân viên" />
                <span>{filteredStaff.length} / {staff.length} nhân viên</span>
              </div>
              {filteredStaff.length === 0 ? (
                <div className="staff-empty-state">
                  <span aria-hidden="true">👥</span>
                  <h3>{staff.length ? "Không tìm thấy nhân viên" : "Chưa có nhân viên được phân công"}</h3>
                  <p>{staff.length ? "Thử từ khóa khác." : "Liên hệ Admin để phân nhân viên vào nhà xe."}</p>
                </div>
              ) : (
                <div className="staff-table-wrap">
                  <table className="staff-table">
                    <thead><tr><th>Nhân viên</th><th>Vị trí</th><th>Trạng thái</th></tr></thead>
                    <tbody>
                      {filteredStaff.map((member) => (
                        <tr key={member.id}>
                          <td><strong>{member.username}</strong><small>Mã nhân viên #{member.userId}</small></td>
                          <td>{POSITION_LABELS[member.position] || member.position}</td>
                          <td><span className={`staff-status ${member.active ? "active" : "inactive"}`}>{member.active ? "Đang hoạt động" : "Tạm dừng"}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ) : (
            <section className="staff-panel" role="tabpanel">
              <div className="staff-panel-header staff-assignment-heading">
                <div>
                  <h2>Nhân viên theo chuyến</h2>
                  <p>Phân công tài xế và phụ xe cho các chuyến của nhà xe.</p>
                </div>
                <button type="button" className="staff-primary-button" onClick={() => setModal({ assignment: null })} disabled={!trips.length || !staff.some((member) => member.active)}>
                  + Phân công chuyến
                </button>
              </div>
              <div className="staff-trip-filter">
                <label htmlFor="staff-trip-select">Chọn chuyến xe</label>
                <select id="staff-trip-select" value={selectedTripId} onChange={(event) => setSelectedTripId(event.target.value)}>
                  <option value="">Chọn chuyến</option>
                  {trips.map((trip) => (
                    <option key={trip.id} value={trip.id}>
                      {trip.departureLocation} → {trip.arrivalLocation} · {formatDateTime(trip.departureTime)}
                    </option>
                  ))}
                </select>
              </div>
              {!trips.length ? (
                <div className="staff-empty-state">
                  <span aria-hidden="true">🚌</span><h3>Chưa có chuyến xe</h3>
                  <p>Nhà xe cần có chuyến xe trước khi phân công nhân viên.</p>
                </div>
              ) : !selectedTripId ? (
                <div className="staff-empty-state"><h3>Chọn chuyến xe</h3><p>Chọn chuyến để xem hoặc quản lý nhân viên được phân công.</p></div>
              ) : selectedTripAssignments.length === 0 ? (
                <div className="staff-empty-state">
                  <span aria-hidden="true">📋</span><h3>Chưa phân công nhân viên</h3>
                  <p>Thêm tài xế hoặc phụ xe để hoàn thiện nhân sự cho chuyến.</p>
                </div>
              ) : (
                <div className="staff-table-wrap">
                  <table className="staff-table">
                    <thead><tr><th>Nhân viên</th><th>Nhiệm vụ</th><th>Thao tác</th></tr></thead>
                    <tbody>
                      {selectedTripAssignments.map((assignment) => (
                        <tr key={assignment.id}>
                          <td><strong>{assignment.username}</strong><small>Mã nhân viên #{assignment.userId}</small></td>
                          <td>{POSITION_LABELS[assignment.position] || assignment.position}</td>
                          <td>
                            <div className="staff-row-actions">
                              <button type="button" onClick={() => setModal({ assignment })}>Chỉnh sửa</button>
                              <button type="button" className="danger" onClick={() => removeAssignment(assignment)}>Xóa</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </>
      ) : null}

      {modal && (
        <AssignmentModal
          assignment={modal.assignment}
          trips={trips}
          staff={staff}
          onClose={() => setModal(null)}
          onSave={saveAssignment}
        />
      )}
    </section>
  );
}
