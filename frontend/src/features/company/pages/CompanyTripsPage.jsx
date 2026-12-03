import { useCallback, useEffect, useState } from "react";
import {
  fetchCompanyTrips,
  fetchTripFormOptions,
  postCreateTrip,
  putUpdateCompanyTrip,
} from "../api";
import "./company-trips.css";

const TRIP_STATUS_LABELS = {
  SCHEDULED: "Đã lên lịch",
  BOARDING: "Đang đón khách",
  DEPARTED: "Đã khởi hành",
  COMPLETED: "Hoàn thành",
  CANCELLED: "Đã hủy",
};

function getLocalDate() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function toLocalDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (part) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatPrice(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value ?? 0);
}

function formatCalculatedArrival(departureTime, durationMinutes) {
  if (!departureTime || !durationMinutes) return "";
  const departure = new Date(departureTime);
  if (Number.isNaN(departure.getTime())) return "";
  departure.setMinutes(departure.getMinutes() + Number(durationMinutes));
  return formatDateTime(departure.toISOString());
}

function createForm(date, trip = null) {
  let departureTime = trip ? toLocalDateTime(trip.departureTime) : "";
  let arrivalTime = trip ? toLocalDateTime(trip.arrivalTime) : "";
  if (!trip) {
    let departure = new Date(`${date}T08:00:00`);
    if (date === getLocalDate()) {
      departure = new Date();
      departure.setMinutes(departure.getMinutes() + 60, 0, 0);
      if (departure.getMinutes() > 0) {
        departure.setHours(departure.getHours() + 1, 0, 0, 0);
      }
    }
    const arrival = new Date(departure);
    arrival.setHours(arrival.getHours() + 6);
    departureTime = toLocalDateTime(departure);
    arrivalTime = toLocalDateTime(arrival);
  }

  return {
    routeId: trip?.routeId ?? "",
    vehicleId: trip?.vehicleId ?? "",
    departureTime,
    arrivalTime,
    ticketPrice: trip?.ticketPrice ?? "",
  };
}

export default function CompanyTripsPage() {
  const [selectedDate, setSelectedDate] = useState(getLocalDate);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");
  const [modal, setModal] = useState(null);
  const [options, setOptions] = useState({ routes: [], vehicles: [] });
  const [form, setForm] = useState(() => createForm(getLocalDate()));

  const loadTrips = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchCompanyTrips(selectedDate);
      setTrips(Array.isArray(data) ? data : []);
    } catch (loadError) {
      setError(loadError.message || "Không thể tải danh sách chuyến.");
      setTrips([]);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  async function openTripForm(trip = null) {
    setError("");
    setModalError("");
    try {
      const tripOptions = await fetchTripFormOptions();
      const routes = Array.isArray(tripOptions?.routes) ? tripOptions.routes : [];
      const vehicles = Array.isArray(tripOptions?.vehicles) ? tripOptions.vehicles : [];
      setOptions({ routes, vehicles });
      setForm({
        ...createForm(selectedDate, trip),
        routeId: trip?.routeId ?? routes[0]?.id ?? "",
        vehicleId: trip?.vehicleId ?? vehicles[0]?.id ?? "",
      });
      setModal(trip ?? false);
    } catch (formError) {
      setError(formError.message || "Không thể tải tuyến đường và xe của nhà xe.");
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setModalError("");
    const payload = {
      routeId: Number(form.routeId),
      vehicleId: Number(form.vehicleId),
      departureTime: form.departureTime,
      ticketPrice: Number(form.ticketPrice),
    };

    try {
      if (modal) {
        await putUpdateCompanyTrip(modal.id, payload);
      } else {
        await postCreateTrip(payload);
      }
      const departureDate = form.departureTime.split("T")[0];
      setModal(null);
      if (departureDate !== selectedDate) {
        setSelectedDate(departureDate);
      } else {
        await loadTrips();
      }
    } catch (saveError) {
      setModalError(saveError.message || "Không thể lưu chuyến xe.");
    } finally {
      setSaving(false);
    }
  }

  const totalSeats = trips.reduce((total, trip) => total + (trip.totalSeats || 0), 0);
  const soldSeats = trips.reduce((total, trip) => total + (trip.soldSeats || 0), 0);

  return (
    <section className="company-trips-page">
      <header className="company-trips-header">
        <div>
          <p className="company-trips-eyebrow">ĐIỀU HÀNH NHÀ XE</p>
          <h1>Quản lý chuyến xe</h1>
          <p>Theo dõi lịch chạy và cập nhật các chuyến của nhà xe.</p>
        </div>
        <div className="company-trips-header-actions">
          <label className="company-trips-date">
            <span>Ngày khởi hành</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
            />
          </label>
          <button
            type="button"
            className="company-trips-button primary"
            onClick={() => openTripForm()}
          >
            + Tạo chuyến
          </button>
        </div>
      </header>

      {error && (
        <div className="company-trips-alert" role="alert">
          <span>{error}</span>
          <button type="button" onClick={loadTrips} disabled={loading}>Thử lại</button>
        </div>
      )}

      <div className="company-trips-summary">
        <article><span>Chuyến trong ngày</span><strong>{trips.length}</strong></article>
        <article><span>Ghế đã bán</span><strong>{soldSeats}</strong></article>
        <article><span>Tổng số ghế</span><strong>{totalSeats}</strong></article>
      </div>

      <section className="company-trips-panel" aria-label="Danh sách chuyến xe">
        <div className="company-trips-panel-header">
          <div>
            <h2>
              Lịch chạy ngày{" "}
              {new Intl.DateTimeFormat("vi-VN", { dateStyle: "long" }).format(
                new Date(`${selectedDate}T00:00:00`),
              )}
            </h2>
            <p>Chỉ hiển thị các chuyến thuộc nhà xe đang đăng nhập.</p>
          </div>
          <button
            type="button"
            className="company-trips-button secondary"
            onClick={loadTrips}
            disabled={loading}
          >
            {loading ? "Đang tải..." : "Làm mới"}
          </button>
        </div>

        {loading ? (
          <div className="company-trips-state">Đang tải danh sách chuyến...</div>
        ) : trips.length === 0 ? (
          <div className="company-trips-state">
            <span aria-hidden="true">🚌</span>
            <h3>Chưa có chuyến trong ngày này</h3>
            <p>Tạo chuyến mới để bắt đầu khai thác.</p>
            <button type="button" className="company-trips-button primary" onClick={() => openTripForm()}>
              + Tạo chuyến
            </button>
          </div>
        ) : (
          <div className="company-trips-table-wrap">
            <table className="company-trips-table">
              <thead>
                <tr>
                  <th>Tuyến đường</th>
                  <th>Khởi hành</th>
                  <th>Đến nơi</th>
                  <th>Phương tiện</th>
                  <th>Ghế</th>
                  <th>Giá vé</th>
                  <th>Trạng thái</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {trips.map((trip) => (
                  <tr key={trip.id}>
                    <td><strong>{trip.routeName || "Tuyến chưa cập nhật"}</strong><small>Chuyến #{trip.id}</small></td>
                    <td>{formatDateTime(trip.departureTime)}</td>
                    <td>{formatDateTime(trip.arrivalTime)}</td>
                    <td>{trip.licensePlate || "—"}</td>
                    <td>{trip.soldSeats || 0} / {trip.totalSeats || 0}</td>
                    <td>{formatPrice(trip.ticketPrice)}</td>
                    <td>
                      <span className={`company-trip-status ${(trip.tripStatus || "").toLowerCase()}`}>
                        {TRIP_STATUS_LABELS[trip.tripStatus] || trip.tripStatus || "—"}
                      </span>
                    </td>
                    <td>
                      <button type="button" className="company-trip-edit" onClick={() => openTripForm(trip)}>
                        Chỉnh sửa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modal !== null && (
        <div
          className="company-trip-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) setModal(null);
          }}
        >
          <form className="company-trip-modal" onSubmit={handleSubmit}>
            <header>
              <div>
                <p className="company-trips-eyebrow">{modal ? "CẬP NHẬT LỊCH CHẠY" : "LỊCH CHẠY MỚI"}</p>
                <h2>{modal ? `Chỉnh sửa chuyến #${modal.id}` : "Tạo chuyến xe"}</h2>
              </div>
              <button type="button" aria-label="Đóng" onClick={() => !saving && setModal(null)}>×</button>
            </header>
            <div className="company-trip-form">
              {modalError && <p className="company-trips-alert" role="alert">{modalError}</p>}
              {(!options.routes.length || !options.vehicles.length) && (
                <p className="company-trips-alert" role="alert">
                  Cần có tuyến đường và xe đang hoạt động trước khi tạo chuyến.
                </p>
              )}
              <label>
                Tuyến đường
                <select name="routeId" value={form.routeId} onChange={handleChange} required>
                  <option value="">Chọn tuyến đường</option>
                  {options.routes.map((route) => (
                    <option key={route.id} value={route.id}>{route.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Xe
                <select name="vehicleId" value={form.vehicleId} onChange={handleChange} required>
                  <option value="">Chọn xe</option>
                  {options.vehicles.map((vehicle) => (
                    <option key={vehicle.id} value={vehicle.id}>
                      {vehicle.name ? `${vehicle.name} · ` : ""}{vehicle.licensePlate}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Thời gian khởi hành
                <input type="datetime-local" name="departureTime" value={form.departureTime} onChange={handleChange} required />
              </label>
              <label>
                Thời gian đến (tự động tính)
                <input
                  type="text"
                  value={
                    formatCalculatedArrival(
                      form.departureTime,
                      options.routes.find((route) => String(route.id) === String(form.routeId))
                        ?.estimatedDurationMinutes,
                    ) || "Chọn tuyến và thời gian khởi hành"
                  }
                  readOnly
                />
              </label>
              <label>
                Giá vé (VND)
                <input type="number" name="ticketPrice" value={form.ticketPrice} onChange={handleChange} min="0" step="1000" required />
              </label>
            </div>
            <footer>
              <button type="button" className="company-trips-button secondary" onClick={() => !saving && setModal(null)}>
                Hủy
              </button>
              <button type="submit" className="company-trips-button primary" disabled={saving || !options.routes.length || !options.vehicles.length}>
                {saving ? "Đang lưu..." : modal ? "Lưu thay đổi" : "Tạo chuyến"}
              </button>
            </footer>
          </form>
        </div>
      )}
    </section>
  );
}
