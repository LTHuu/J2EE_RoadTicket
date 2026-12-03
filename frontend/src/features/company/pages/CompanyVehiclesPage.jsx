import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createCompanyVehicle,
  getCompanyVehicles,
  getUserCompanyLinks,
  updateCompanyVehicle,
} from "../api";
import "./company-vehicles.css";

const VEHICLE_TYPES = [
  { value: "SEATER", label: "Ghế ngồi" },
  { value: "SLEEPER", label: "Giường nằm" },
  { value: "LIMOUSINE", label: "Limousine" },
];

const VEHICLE_TYPE_LABELS = Object.fromEntries(
  VEHICLE_TYPES.map(({ value, label }) => [value, label]),
);

function emptyForm() {
  return {
    licensePlate: "",
    name: "",
    type: "SEATER",
    seatCapacity: "",
    active: true,
  };
}

function VehicleModal({ vehicle, companyId, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    ...emptyForm(),
    ...(vehicle || {}),
    seatCapacity: vehicle?.seatCapacity ?? "",
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      busCompanyId: companyId,
      licensePlate: form.licensePlate.trim(),
      name: form.name.trim(),
      type: form.type,
      seatCapacity: Number(form.seatCapacity),
      active: form.active,
    };

    try {
      if (vehicle) {
        await updateCompanyVehicle(vehicle.id, payload);
      } else {
        await createCompanyVehicle(payload);
      }
      await onSaved();
      onClose();
    } catch (saveError) {
      setError(saveError.message || "Không thể lưu thông tin xe.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="company-vehicle-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <form className="company-vehicle-modal" onSubmit={submit}>
        <header>
          <div>
            <p className="company-vehicle-eyebrow">{vehicle ? "CẬP NHẬT PHƯƠNG TIỆN" : "PHƯƠNG TIỆN MỚI"}</p>
            <h2>{vehicle ? `Chỉnh sửa xe ${vehicle.licensePlate}` : "Thêm xe vào nhà xe"}</h2>
          </div>
          <button type="button" aria-label="Đóng" onClick={() => !saving && onClose()}>
            ×
          </button>
        </header>
        <div className="company-vehicle-form">
          {error && <p className="company-vehicle-alert" role="alert">{error}</p>}
          <label>
            Biển số xe
            <input
              name="licensePlate"
              value={form.licensePlate}
              onChange={handleChange}
              maxLength={20}
              required
            />
            {vehicle && Number(form.seatCapacity) < (vehicle.totalSeatCount || 0) && (
              <small className="company-vehicle-capacity-warning">
                Giảm sức chứa không xóa ghế đã tạo; xe hiện có {vehicle.totalSeatCount} ghế.
              </small>
            )}
          </label>
          <label>
            Tên xe
            <input name="name" value={form.name} onChange={handleChange} />
          </label>
          <label>
            Loại xe
            <select name="type" value={form.type} onChange={handleChange} required>
              {VEHICLE_TYPES.map((type) => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </label>
          <label>
            Sức chứa khai báo (ghế)
            <input
              type="number"
              name="seatCapacity"
              value={form.seatCapacity}
              onChange={handleChange}
              min="1"
              step="1"
              required
            />
          </label>
          <label className="company-vehicle-checkbox">
            <input
              type="checkbox"
              name="active"
              checked={form.active}
              onChange={handleChange}
            />
            <span>Xe đang hoạt động</span>
          </label>
        </div>
        <footer>
          <button type="button" className="company-vehicle-button secondary" onClick={() => !saving && onClose()}>
            Hủy
          </button>
          <button type="submit" className="company-vehicle-button primary" disabled={saving}>
            {saving ? "Đang lưu..." : vehicle ? "Lưu thay đổi" : "Thêm xe"}
          </button>
        </footer>
      </form>
    </div>
  );
}

export default function CompanyVehiclesPage({ session }) {
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (!session?.userId) {
        throw new Error("Không xác định được tài khoản. Vui lòng đăng nhập lại.");
      }
      const links = await getUserCompanyLinks();
      const ownCompany = links.find((link) => link.active && link.busCompanyId);
      if (!ownCompany) {
        setCompany(null);
        setVehicles([]);
        throw new Error("Tài khoản chưa được liên kết với nhà xe. Vui lòng liên hệ Admin.");
      }

      setCompany({ id: ownCompany.busCompanyId, name: ownCompany.busCompanyName });
      setVehicles(await getCompanyVehicles(ownCompany.busCompanyId));
    } catch (loadError) {
      setError(loadError.message || "Không thể tải danh sách xe.");
    } finally {
      setLoading(false);
    }
  }, [session?.userId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredVehicles = useMemo(() => {
    const search = keyword.trim().toLowerCase();
    if (!search) return vehicles;
    return vehicles.filter((vehicle) =>
      [vehicle.licensePlate, vehicle.name, vehicle.type]
        .some((value) => String(value ?? "").toLowerCase().includes(search)),
    );
  }, [keyword, vehicles]);

  async function toggleVehicleStatus(vehicle) {
    const action = vehicle.active ? "tạm dừng" : "kích hoạt";
    if (!window.confirm(`Bạn muốn ${action} xe ${vehicle.licensePlate}?`)) return;
    try {
      setError("");
      await updateCompanyVehicle(vehicle.id, {
        busCompanyId: company.id,
        licensePlate: vehicle.licensePlate,
        name: vehicle.name,
        type: vehicle.type,
        seatCapacity: vehicle.seatCapacity,
        active: !vehicle.active,
      });
      await loadData();
    } catch (updateError) {
      setError(updateError.message || `Không thể ${action} xe.`);
    }
  }

  const activeVehicles = vehicles.filter((vehicle) => vehicle.active).length;
  const activeCapacity = vehicles
    .filter((vehicle) => vehicle.active)
    .reduce((total, vehicle) => total + (vehicle.seatCapacity || 0), 0);
  const activeSeatCount = vehicles
    .filter((vehicle) => vehicle.active)
    .reduce((total, vehicle) => total + (vehicle.activeSeatCount || 0), 0);

  return (
    <section className="company-vehicles-page">
      <header className="company-vehicles-header">
        <div>
          <p className="company-vehicle-eyebrow">ĐIỀU HÀNH NHÀ XE</p>
          <h1>Quản lý phương tiện</h1>
          <p>{company?.name || "Theo dõi xe và sức chứa khai báo của nhà xe."}</p>
        </div>
        <div className="company-vehicles-header-actions">
          <button
            type="button"
            className="company-vehicle-button secondary"
            onClick={loadData}
            disabled={loading}
          >
            {loading ? "Đang tải..." : "Làm mới"}
          </button>
          <button
            type="button"
            className="company-vehicle-button primary"
            onClick={() => setModal({ vehicle: null })}
            disabled={!company}
          >
            + Thêm xe
          </button>
        </div>
      </header>

      {error && (
        <div className="company-vehicle-alert page-alert" role="alert">
          <span>{error}</span>
          <button type="button" onClick={loadData} disabled={loading}>Thử lại</button>
        </div>
      )}

      <div className="company-vehicle-summary">
        <article><span>Tổng số xe</span><strong>{vehicles.length}</strong></article>
        <article><span>Đang hoạt động</span><strong>{activeVehicles}</strong></article>
        <article><span>Ghế đã tạo / sức chứa</span><strong>{activeSeatCount} / {activeCapacity}</strong></article>
      </div>

      <div className="company-vehicle-notice">
        <strong>Lưu ý về số ghế:</strong> Khi tạo xe, hệ thống tự tạo ghế đánh số 1 đến sức chứa, tầng 1. Tăng sức chứa sẽ thêm ghế; giảm sức chứa không xóa ghế đã tạo.
      </div>

      <section className="company-vehicle-panel" aria-label="Danh sách phương tiện">
        <div className="company-vehicle-panel-header">
          <div>
            <h2>Danh sách xe</h2>
            <p>Phương tiện trong nhà xe đang đăng nhập.</p>
          </div>
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Tìm biển số, tên xe..."
            aria-label="Tìm phương tiện"
          />
        </div>

        {loading ? (
          <div className="company-vehicle-state">Đang tải danh sách xe...</div>
        ) : filteredVehicles.length === 0 ? (
          <div className="company-vehicle-state">
            <span aria-hidden="true">🚌</span>
            <h3>{vehicles.length ? "Không tìm thấy xe phù hợp" : "Nhà xe chưa có phương tiện"}</h3>
            <p>{vehicles.length ? "Thử từ khóa tìm kiếm khác." : "Thêm xe để bắt đầu khai báo phương tiện và sức chứa."}</p>
          </div>
        ) : (
          <div className="company-vehicle-table-wrap">
            <table className="company-vehicle-table">
              <thead>
                <tr>
                  <th>Phương tiện</th>
                  <th>Loại xe</th>
                  <th>Ghế đã tạo / sức chứa</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredVehicles.map((vehicle) => (
                  <tr key={vehicle.id}>
                    <td>
                      <strong>{vehicle.licensePlate}</strong>
                      <small>{vehicle.name || `Mã xe #${vehicle.id}`}</small>
                    </td>
                    <td>{VEHICLE_TYPE_LABELS[vehicle.type] || vehicle.type}</td>
                    <td><strong>{vehicle.activeSeatCount ?? "—"} / {vehicle.seatCapacity}</strong></td>
                    <td>
                      <span className={`company-vehicle-status ${vehicle.active ? "active" : "inactive"}`}>
                        {vehicle.active ? "Đang hoạt động" : "Tạm dừng"}
                      </span>
                    </td>
                    <td>
                      <div className="company-vehicle-actions">
                        <button
                          type="button"
                          onClick={() => navigate(`/operations/vehicles/${vehicle.id}/seats`)}
                        >
                          Quản lý ghế
                        </button>
                        <button type="button" onClick={() => setModal({ vehicle })}>Chỉnh sửa</button>
                        <button
                          type="button"
                          className={vehicle.active ? "danger" : ""}
                          onClick={() => toggleVehicleStatus(vehicle)}
                        >
                          {vehicle.active ? "Tạm dừng" : "Kích hoạt"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modal && (
        <VehicleModal
          vehicle={modal.vehicle}
          companyId={company.id}
          onClose={() => setModal(null)}
          onSaved={loadData}
        />
      )}
    </section>
  );
}
