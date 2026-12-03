import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "../api";
import { getAllTickets } from "../../tickets/api";
import "./admin-dashboard.css";

function asList(value, label) {
  if (!Array.isArray(value)) {
    throw new Error(`Dữ liệu ${label} không đúng định dạng.`);
  }
  return value;
}

function formatDateTime(value) {
  if (!value) return "Chưa có lịch";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Chưa có lịch";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [usersData, companiesData, tripsData, vehiclesData, ticketsData] =
        await Promise.all([
          adminApi.users.list(),
          adminApi.companies.list(),
          adminApi.trips.list(),
          adminApi.vehicles.list(),
          getAllTickets(),
        ]);
      const users = asList(usersData, "người dùng");
      const companies = asList(companiesData, "nhà xe");
      const trips = asList(tripsData, "chuyến xe");
      const vehicles = asList(vehiclesData, "phương tiện");
      const tickets = asList(ticketsData, "vé");
      const now = Date.now();

      setStats({
        users,
        companies,
        trips,
        vehicles,
        tickets,
        upcomingTrips: trips.filter((trip) => {
          const departure = new Date(trip.departureTime).getTime();
          return Number.isFinite(departure)
            && departure >= now
            && !["CANCELLED", "COMPLETED"].includes(trip.status);
        }),
        activeTickets: tickets.filter((ticket) => ticket.status !== "CANCELLED"),
      });
    } catch (loadError) {
      setError(loadError.message || "Không thể tải thống kê hệ thống.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const nextTrips = stats
    ? [...stats.upcomingTrips]
        .sort((left, right) =>
          new Date(left.departureTime).getTime() - new Date(right.departureTime).getTime()
        )
        .slice(0, 5)
    : [];

  return (
    <section className="admin-dashboard">
      <header className="admin-dashboard-header">
        <div>
          <p className="admin-dashboard-eyebrow">QUẢN TRỊ ROADTICKET</p>
          <h1>Tổng quan hệ thống</h1>
          <p>Theo dõi nhanh tài khoản, nhà xe, chuyến đi, phương tiện và vé.</p>
        </div>
        <button
          type="button"
          className="admin-dashboard-refresh"
          onClick={loadStats}
          disabled={loading}
        >
          {loading ? "Đang tải..." : "Làm mới"}
        </button>
      </header>

      {error && (
        <div className="admin-dashboard-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={loadStats} disabled={loading}>Thử lại</button>
        </div>
      )}

      <div className="admin-dashboard-stats">
        <article className="admin-dashboard-card users">
          <span>Tài khoản</span>
          <strong>{stats?.users.length ?? "—"}</strong>
          <small>{stats ? `${stats.users.filter((user) => user.role === "CUSTOMER").length} khách hàng` : "Toàn hệ thống"}</small>
        </article>
        <article className="admin-dashboard-card companies">
          <span>Nhà xe</span>
          <strong>{stats?.companies.length ?? "—"}</strong>
          <small>{stats ? `${stats.companies.filter((company) => company.status !== "INACTIVE").length} đang hoạt động` : "Toàn hệ thống"}</small>
        </article>
        <article className="admin-dashboard-card trips">
          <span>Chuyến xe</span>
          <strong>{stats?.trips.length ?? "—"}</strong>
          <small>{stats ? `${stats.upcomingTrips.length} chuyến sắp khởi hành` : "Toàn hệ thống"}</small>
        </article>
        <article className="admin-dashboard-card vehicles">
          <span>Phương tiện</span>
          <strong>{stats?.vehicles.length ?? "—"}</strong>
          <small>{stats ? `${stats.vehicles.filter((vehicle) => vehicle.active).length} xe đang hoạt động` : "Toàn hệ thống"}</small>
        </article>
        <article className="admin-dashboard-card tickets">
          <span>Vé</span>
          <strong>{stats?.tickets.length ?? "—"}</strong>
          <small>{stats ? `${stats.activeTickets.length} vé chưa hủy` : "Toàn hệ thống"}</small>
        </article>
      </div>

      <div className="admin-dashboard-content">
        <section className="admin-dashboard-panel">
          <header>
            <div>
              <h2>Chuyến sắp khởi hành</h2>
              <p>{stats ? `${stats.upcomingTrips.length} chuyến đang được lên lịch` : "Dữ liệu được tải từ hệ thống"}</p>
            </div>
            <Link to="/admin/trips">Quản lý chuyến</Link>
          </header>
          {loading ? (
            <div className="admin-dashboard-empty">Đang tải dữ liệu...</div>
          ) : nextTrips.length === 0 ? (
            <div className="admin-dashboard-empty">Hiện chưa có chuyến sắp khởi hành.</div>
          ) : (
            <div className="admin-dashboard-table-wrap">
              <table className="admin-dashboard-table">
                <thead>
                  <tr>
                    <th>Tuyến</th>
                    <th>Xe</th>
                    <th>Khởi hành</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {nextTrips.map((trip) => (
                    <tr key={trip.id}>
                      <td>{trip.departureLocation || "?"} → {trip.arrivalLocation || "?"}</td>
                      <td>{trip.licensePlate || trip.vehicleName || "—"}</td>
                      <td>{formatDateTime(trip.departureTime)}</td>
                      <td>{trip.status || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="admin-dashboard-panel admin-dashboard-links">
          <h2>Truy cập nhanh</h2>
          <Link to="/admin/users">Quản lý người dùng <span>→</span></Link>
          <Link to="/admin/companies">Quản lý nhà xe <span>→</span></Link>
          <Link to="/admin/vehicles">Quản lý phương tiện <span>→</span></Link>
          <Link to="/admin/tickets">Quản lý vé <span>→</span></Link>
        </section>
      </div>
    </section>
  );
}
