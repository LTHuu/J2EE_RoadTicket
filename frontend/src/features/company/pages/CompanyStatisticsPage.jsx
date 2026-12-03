import { useEffect, useState } from "react";
import { getCompanyStatistics } from "../api";

export default function CompanyStatisticsPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getCompanyStatistics()
      .then(setStats)
      .catch((loadError) => setError(loadError.message));
  }, []);

  const cards = stats ? [
    ["Chuyến xe", stats.totalTrips],
    ["Xe", stats.totalVehicles],
    ["Tổng vé", stats.totalTickets],
    ["Vé xác nhận", stats.confirmedTickets],
    ["Đã check-in", stats.checkedInTickets],
    ["Đã hủy", stats.cancelledTickets],
  ] : [];

  return (
    <section style={{ maxWidth: "1100px", margin: "32px auto", padding: "24px" }}>
      <h1>Thống kê nhà xe</h1>
      {error && <p role="alert" style={{ color: "#b91c1c" }}>{error}</p>}
      {!stats && !error && <p>Đang tải thống kê...</p>}
      {stats && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px" }}>
            {cards.map(([label, value]) => (
              <article key={label} style={{ border: "1px solid #e2e8f0", borderRadius: "12px", padding: "18px" }}>
                <div style={{ color: "#64748b" }}>{label}</div>
                <strong style={{ fontSize: "28px" }}>{value}</strong>
              </article>
            ))}
          </div>
          <article style={{ marginTop: "20px", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "18px" }}>
            <div style={{ color: "#64748b" }}>Doanh thu ước tính</div>
            <strong style={{ fontSize: "28px", color: "#1677d2" }}>
              {Number(stats.revenue || 0).toLocaleString("vi-VN")}đ
            </strong>
          </article>
        </>
      )}
    </section>
  );
}
