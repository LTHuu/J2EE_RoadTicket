import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getMyAssignedTrips,
  getTripStopPoints,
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
      setStopsError("");
      setStopsLoading(false);
      return undefined;
    }

    let cancelled = false;
    setStopPoints([]);
    setStopsError("");
    setStopsLoading(true);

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


    return () => {
      cancelled = true;
    };
  }, [selectedTrip?.id, stopsRefreshKey]);

  return (
    <section className="assigned-trips-page">
      <header className="assigned-trips-header">
        <div>
          <p className="assigned-trips-eyebrow">KHU VỰC NHÂN VIÊN</p>
          <h1>Chuy&#7871;n &#273;&#432;&#7907;c ph&#226;n c&#244;ng</h1>
          <p>Ch&#7885;n chuy&#7871;n &#273;&#432;&#7907;c ph&#226;n c&#244;ng &#273;&#7875; xem th&#7913; t&#7921; v&#224; &#273;&#7883;a ch&#7881; c&#225;c &#273;i&#7875;m d&#7915;ng.</p>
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
              <span aria-hidden="true">&#128205;</span>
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
              <span aria-hidden="true">&#128205;</span>
              <p>Ch&#7885;n m&#7897;t chuy&#7871;n &#273;&#7875; xem c&#225;c &#273;i&#7875;m d&#7915;ng.</p>
            </div>
          ) : (
            <>
              <div className="stop-point-heading">
                <p className="assigned-trips-eyebrow">LỘ TRÌNH</p>
                <h2>
                  {selectedTrip.departureLocation}{" "}
              <span aria-hidden="true">&#128205;</span>
                  {selectedTrip.arrivalLocation}
                </h2>
                <p>{formatDateTime(selectedTrip.departureTime)}</p>
                <div className="assigned-trip-actions">
                  <Link to={`/operations/passengers?tripId=${selectedTrip.id}`}>Xem hành khách</Link>
                  <Link to={`/operations/check-in?tripId=${selectedTrip.id}`}>Mở check-in</Link>
                </div>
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

            </>
          )}
        </section>
      </div>
    </section>
  );
}





