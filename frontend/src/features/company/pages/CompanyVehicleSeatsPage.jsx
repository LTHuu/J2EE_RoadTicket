import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getCompanyVehicleSeats,
  getCompanyVehicles,
  syncCompanyVehicleSeats,
  updateCompanyVehicleSeat,
} from "../api";
import "./company-vehicle-seats.css";

export default function CompanyVehicleSeatsPage() {
  const { vehicleId } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingSeatId, setSavingSeatId] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [vehicles, vehicleSeats] = await Promise.all([
        getCompanyVehicles(),
        getCompanyVehicleSeats(vehicleId),
      ]);
      const selectedVehicle = vehicles.find((item) => item.id === Number(vehicleId));
      if (!selectedVehicle) {
        throw new Error("Không tìm thấy xe trong nhà xe của bạn.");
      }
      setVehicle(selectedVehicle);
      setSeats(vehicleSeats);
    } catch (loadError) {
      setError(loadError.message || "Không thể tải danh sách ghế.");
    } finally {
      setLoading(false);
    }
  }, [vehicleId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function updateSeatField(seatId, field, value) {
    setSeats((current) => current.map((seat) =>
      seat.id === seatId ? { ...seat, [field]: value } : seat
    ));
  }

  async function saveSeat(seat) {
    setSavingSeatId(seat.id);
    setError("");
    setNotice("");
    try {
      const updatedSeat = await updateCompanyVehicleSeat(vehicleId, seat.id, {
        seatNumber: seat.seatNumber.trim(),
        floor: Number(seat.floor),
        active: seat.active,
      });
      setSeats((current) => current.map((item) =>
        item.id === seat.id ? updatedSeat : item
      ));
      setNotice(`Đã cập nhật ghế ${updatedSeat.seatNumber}.`);
    } catch (saveError) {
      setError(saveError.message || "Không thể cập nhật ghế.");
    } finally {
      setSavingSeatId(null);
    }
  }

  async function syncSeats() {
    setSyncing(true);
    setError("");
    setNotice("");
    try {
      const updatedSeats = await syncCompanyVehicleSeats(vehicleId);
      setSeats(updatedSeats);
      setNotice("Đã bổ sung các ghế còn thiếu theo sức chứa khai báo.");
    } catch (syncError) {
      setError(syncError.message || "Không thể bổ sung ghế.");
    } finally {
      setSyncing(false);
    }
  }

  const activeSeatCount = seats.filter((seat) => seat.active).length;
  const orderedSeats = [...seats].sort((left, right) =>
    left.floor - right.floor
      || left.seatNumber.localeCompare(right.seatNumber, undefined, { numeric: true }),
  );

  return (
    <section className="company-seats-page">
      <header className="company-seats-header">
        <div>
          <button type="button" className="company-seats-back" onClick={() => navigate("/operations/vehicles")}>
            ← Danh sách xe
          </button>
          <p className="company-seats-eyebrow">CẤU HÌNH PHƯƠNG TIỆN</p>
          <h1>Quản lý ghế {vehicle ? `- ${vehicle.licensePlate}` : ""}</h1>
          <p>{vehicle?.name || "Theo dõi số ghế và trạng thái từng ghế của xe."}</p>
        </div>
        <div className="company-seats-header-actions">
          <button type="button" className="company-seats-refresh" onClick={loadData} disabled={loading || syncing}>
            {loading ? "Đang tải..." : "Làm mới"}
          </button>
          <button
            type="button"
            className="company-seats-sync"
            onClick={syncSeats}
            disabled={!vehicle || loading || syncing || seats.length >= vehicle.seatCapacity}
          >
            {syncing ? "Đang bổ sung..." : "Bổ sung ghế còn thiếu"}
          </button>
        </div>
      </header>

      {vehicle && (
        <div className="company-seats-summary">
          <article><span>Tổng ghế đã khai báo</span><strong>{seats.length}</strong></article>
          <article><span>Đang mở bán</span><strong>{activeSeatCount}</strong></article>
          <article><span>Sức chứa khai báo</span><strong>{vehicle.seatCapacity}</strong></article>
        </div>
      )}

      <div className="company-seats-info">
        Số ghế được dùng khi bán vé là các ghế đang hoạt động. Không thể khóa ghế nếu ghế đó đã có vé đặt hoặc xác nhận cho chuyến sắp tới. Nút “Bổ sung ghế còn thiếu” cũng dùng được để cập nhật xe đã tạo trước đây.
      </div>

      {error && <div className="company-seats-alert" role="alert">{error}</div>}
      {notice && <div className="company-seats-success" role="status">{notice}</div>}

      <section className="company-seats-panel" aria-label="Danh sách ghế trên xe">
        <div className="company-seats-panel-heading">
          <div>
            <h2>Sơ đồ ghế</h2>
            <p>Đổi số ghế, tầng hoặc trạng thái hoạt động.</p>
          </div>
        </div>
        {loading ? (
          <div className="company-seats-empty">Đang tải danh sách ghế...</div>
        ) : seats.length === 0 ? (
          <div className="company-seats-empty">Xe này chưa có ghế nào được khai báo.</div>
        ) : (
          <div className="company-seats-table-wrap">
            <table className="company-seats-table">
              <thead>
                <tr>
                  <th>Số ghế</th>
                  <th>Tầng</th>
                  <th>Trạng thái</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orderedSeats.map((seat) => (
                  <tr key={seat.id}>
                    <td>
                      <input
                        aria-label={`Số ghế ${seat.seatNumber}`}
                        value={seat.seatNumber}
                        maxLength={10}
                        onChange={(event) => updateSeatField(seat.id, "seatNumber", event.target.value)}
                        disabled={savingSeatId === seat.id}
                      />
                    </td>
                    <td>
                      <input
                        aria-label={`Tầng ghế ${seat.seatNumber}`}
                        type="number"
                        min="1"
                        step="1"
                        value={seat.floor}
                        onChange={(event) => updateSeatField(seat.id, "floor", event.target.value)}
                        disabled={savingSeatId === seat.id}
                      />
                    </td>
                    <td>
                      <select
                        aria-label={`Trạng thái ghế ${seat.seatNumber}`}
                        value={seat.active ? "active" : "inactive"}
                        onChange={(event) => updateSeatField(seat.id, "active", event.target.value === "active")}
                        disabled={savingSeatId === seat.id}
                      >
                        <option value="active">Đang hoạt động</option>
                        <option value="inactive">Ngừng sử dụng</option>
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="company-seats-save"
                        onClick={() => saveSeat(seat)}
                        disabled={savingSeatId !== null}
                      >
                        {savingSeatId === seat.id ? "Đang lưu..." : "Lưu"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
