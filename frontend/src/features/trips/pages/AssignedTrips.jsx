import { useEffect, useState } from "react";
import {
  getMyAssignedTrips,
  getTripStopPoints,
  getAssignedTripPassengers,
  updatePassengerCheckIn,
} from "../api.js";
import "./assigned-trips.css";

const TRIP_STATUS_LABELS = {
  SCHEDULED: "Sắp khởi hành",
  BOARDING: "Đang đón khách",
  DEPARTED: "Đã khởi hành",
  COMPLETED: "Hoàn thành",
  CANCELLED: "Đã hủy",
};

function formatDateTime(value) {
  if (!value) return "Chưa cập nhật";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function AssignedTripsPage() {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [stopsRefreshKey, setStopsRefreshKey] = useState(0);
  const [stopPoints, setStopPoints] = useState([]);
  const [tripsLoading, setTripsLoading] = useState(true);
  const [tripsError, setTripsError] = useState("");
  const [stopsLoading, setStopsLoading] = useState(false);
  const [stopsError, setStopsError] = useState("");
  const [passengers, setPassengers] = useState([]);
  const [passengersLoading, setPassengersLoading] = useState(false);

  async function loadTrips() {
    setTripsLoading(true);
    setTripsError("");

    try {
      const data = await getMyAssignedTrips();
      setTrips(Array.isArray(data) ? data : []);
    } catch (error) {
      setTripsError(error.message || "Không thể tải chuyến được phân công.");
    } finally {
      setTripsLoading(false);
    }
  }

  useEffect(() => {
    loadTrips();
  }, []);

  useEffect(() => {
    if (!selectedTrip) {
      setStopPoints([]);
      setPassengers([]);
      setStopsError("");
      setStopsLoading(false);
      return undefined;
    }

    let cancelled = false;
    setStopPoints([]);
    setStopsError("");
    setStopsLoading(true);
    setPassengersLoading(true);

    getTripStopPoints(selectedTrip.id)
      .then((data) => {
        if (!cancelled) {
          setStopPoints(Array.isArray(data) ? data : []);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setStopsError(error.message || "Không thể tải các điểm dừng.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setStopsLoading(false);
        }
      });

    getAssignedTripPassengers(selectedTrip.id)
      .then((data) => {
        if (!cancelled) setPassengers(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setPassengers([]);
      })
      .finally(() => {
        if (!cancelled) setPassengersLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedTrip?.id, stopsRefreshKey]);

  async function handleCheckIn(ticketId, checkedIn) {
    if (!selectedTrip) return;
    try {
      const updated = await updatePassengerCheckIn(
        selectedTrip.id,
        ticketId,
        checkedIn,
      );
      setPassengers((current) =>
        current.map((passenger) =>
          passenger.ticketId === ticketId ? updated : passenger,
        ),
      );
    } catch (error) {
      window.alert(error.message || "Không thể cập nhật check-in.");
    }
  }

  return (
    <section className="assigned-trips-page">
      <header className="assigned-trips-header">
        <div>
          <p className="assigned-trips-eyebrow">KHU VỰC NHÂN VIÊN</p>
          <h1>Chuyến được phân công</h1>
          <p>Chọn chuyến để xem thứ tự và địa chỉ các điểm dừng.</p>
        </div>
        <button
          className="assigned-trips-refresh"
          type="button"
          onClick={loadTrips}
          disabled={tripsLoading}
        >
          Làm mới
        </button>
      </header>

      <div className="assigned-trips-layout">
        <section className="assigned-trip-list" aria-label="Danh sách chuyến">
          <h2>Chuyến của tôi</h2>
          {tripsLoading ? (
            <p className="assigned-trips-message">Đang tải chuyến...</p>
          ) : tripsError ? (
            <div className="assigned-trips-error" role="alert">
              <p>{tripsError}</p>
              <button type="button" onClick={loadTrips}>
                Thử lại
              </button>
            </div>
          ) : trips.length === 0 ? (
            <p className="assigned-trips-message">
              Hiện chưa có chuyến nào được phân công cho bạn.
            </p>
          ) : (
            <div className="assigned-trip-cards">
              {trips.map((trip) => (
                <button
                  className={`assigned-trip-card ${
                    selectedTrip?.id === trip.id ? "is-selected" : ""
                  }`}
                  type="button"
                  key={trip.id}
                  aria-pressed={selectedTrip?.id === trip.id}
                  onClick={() => setSelectedTrip(trip)}
                >
                  <span className="assigned-trip-route">
                    {trip.departureLocation} <span aria-hidden="true">→</span>{" "}
                    {trip.arrivalLocation}
                  </span>
                  <span className="assigned-trip-time">
                    {formatDateTime(trip.departureTime)}
                  </span>
                  <span className="assigned-trip-meta">
                    {trip.vehicleName || "Chưa có thông tin xe"}
                    {trip.licensePlate ? ` · ${trip.licensePlate}` : ""}
                  </span>
                  <span className="assigned-trip-status">
                    {TRIP_STATUS_LABELS[trip.status] || trip.status}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="stop-point-panel" aria-live="polite">
          {!selectedTrip ? (
            <div className="stop-point-placeholder">
              <span aria-hidden="true">📍</span>
              <h2>Điểm dừng của chuyến</h2>
              <p>Chọn một chuyến ở danh sách để xem các điểm dừng.</p>
            </div>
          ) : (
            <>
              <div className="stop-point-heading">
                <p className="assigned-trips-eyebrow">LỘ TRÌNH</p>
                <h2>
                  {selectedTrip.departureLocation}{" "}
                  <span aria-hidden="true">→</span>{" "}
                  {selectedTrip.arrivalLocation}
                </h2>
                <p>{formatDateTime(selectedTrip.departureTime)}</p>
              </div>

              {stopsLoading ? (
                <p className="assigned-trips-message">
                  Đang tải điểm dừng...
                </p>
              ) : stopsError ? (
                <div className="assigned-trips-error" role="alert">
                  <p>{stopsError}</p>
                  <button
                    type="button"
                    onClick={() => setStopsRefreshKey((key) => key + 1)}
                  >
                    Thử lại
                  </button>
                </div>
              ) : stopPoints.length === 0 ? (
                <p className="assigned-trips-message">
                  Tuyến này chưa có điểm dừng đang hoạt động.
                </p>
              ) : (
                <ol className="stop-point-list">
                  {stopPoints.map((stopPoint) => (
                    <li
                      className="stop-point-item"
                      key={stopPoint.id}
                    >
                      <span className="stop-point-number">
                        {stopPoint.sequenceNumber}
                      </span>
                      <div>
                        <h3>{stopPoint.name}</h3>
                        <p>{stopPoint.address}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}

              <div style={{ marginTop: "24px" }}>
                <h2>Hành khách theo chuyến</h2>
                {passengersLoading ? (
                  <p className="assigned-trips-message">Đang tải hành khách...</p>
                ) : passengers.length === 0 ? (
                  <p className="assigned-trips-message">Chưa có hành khách.</p>
                ) : (
                  <div style={{ display: "grid", gap: "10px" }}>
                    {passengers.map((passenger) => (
                      <label
                        key={passenger.ticketId}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "auto 1fr",
                          gap: "12px",
                          alignItems: "center",
                          border: "1px solid #e2e8f0",
                          borderRadius: "10px",
                          padding: "12px",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={passenger.checkedIn}
                          onChange={(event) =>
                            handleCheckIn(
                              passenger.ticketId,
                              event.target.checked,
                            )
                          }
                        />
                        <div>
                          <strong>{passenger.passengerName}</strong>
                          <div>Ghế {passenger.seatNumber} · {passenger.passengerPhone || "Không có số điện thoại"}</div>
                          {passenger.pickupLocation && (
                            <small>Điểm đón: {passenger.pickupLocation}</small>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </section>
  );
}
