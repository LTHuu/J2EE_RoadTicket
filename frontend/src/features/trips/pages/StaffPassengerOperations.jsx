import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  getMyAssignedTrips,
  getTripStopPoints,
  getAssignedTripPassengers,
  updatePassengerCheckIn,
} from "../api.js";
import "./staff-operations.css";

const dateLabel = (value) => value ? new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium", timeStyle: "short",
}).format(new Date(value)) : "Chưa cập nhật";

export default function StaffPassengerOperations({ checkIn = false }) {
  const [params, setParams] = useSearchParams();
  const [trips, setTrips] = useState([]);
  const [tripId, setTripId] = useState(params.get("tripId") || "");
  const [stops, setStops] = useState([]);
  const [passengers, setPassengers] = useState([]);
  const [stopId, setStopId] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    getMyAssignedTrips().then((data) => {
      const rows = Array.isArray(data) ? data : [];
      setTrips(rows);
      const requested = params.get("tripId");
      setTripId(rows.some((trip) => String(trip.id) === requested)
        ? requested : (rows[0] ? String(rows[0].id) : ""));
    }).catch((err) => setError(err.message || "Không tải được chuyến được phân công."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!tripId) { setStops([]); setPassengers([]); return; }
    setParams({ tripId }, { replace: true });
    setStopId("");
    setError("");
    Promise.all([getTripStopPoints(tripId), getAssignedTripPassengers(tripId)])
      .then(([stopRows, passengerRows]) => {
        setStops(Array.isArray(stopRows) ? stopRows : []);
        setPassengers(Array.isArray(passengerRows) ? passengerRows : []);
      })
      .catch((err) => setError(err.message || "Không tải được dữ liệu hành khách."));
  }, [tripId, setParams]);

  const selectedTrip = trips.find((trip) => String(trip.id) === String(tripId));
  const selectedStop = stops.find((stop) => String(stop.id) === stopId);
  const visiblePassengers = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("vi");
    return passengers.filter((person) => {
      const matchesSearch = !keyword || [person.passengerName, person.passengerPhone, person.ticketCode, person.seatNumber]
        .some((value) => String(value || "").toLocaleLowerCase("vi").includes(keyword));
      const pickup = (person.pickupLocation || "").trim().toLocaleLowerCase("vi");
      const matchesStop = !selectedStop || [selectedStop.name, selectedStop.address]
        .some((value) => value?.trim().toLocaleLowerCase("vi") === pickup)
        || (selectedStop.sequenceNumber === 1
          && pickup === (selectedTrip?.departureLocation || "").trim().toLocaleLowerCase("vi"))
        || (selectedStop.sequenceNumber === stops.length
          && pickup === (selectedTrip?.arrivalLocation || "").trim().toLocaleLowerCase("vi"));
      return matchesSearch && matchesStop;
    });
  }, [passengers, search, selectedStop, selectedTrip, stops.length]);

  async function toggleCheckIn(person) {
    setSavingId(person.ticketId);
    try {
      const updated = await updatePassengerCheckIn(tripId, person.ticketId, !person.checkedIn);
      setPassengers((rows) => rows.map((row) => row.ticketId === person.ticketId ? updated : row));
    } catch (err) { setError(err.message || "Không cập nhật được trạng thái check-in."); }
    finally { setSavingId(null); }
  }

  const checkedInCount = passengers.filter((person) => person.checkedIn).length;
  return (
    <section className="staff-ops-page">
      <header className="staff-ops-header">
        <div><span className="staff-ops-eyebrow">VẬN HÀNH CHUYẾN XE</span>
          <h1>{checkIn ? "Check-in hành khách" : "Hành khách theo chuyến"}</h1>
          <p>{checkIn ? "L\u1ecdc theo \u0111i\u1ec3m \u0111\u00f3n ho\u1eb7c t\u00ecm nhanh \u0111\u1ec3 x\u00e1c nh\u1eadn kh\u00e1ch l\u00ean xe." : "Tra c\u1ee9u h\u00e0nh kh\u00e1ch v\u00e0 \u0111i\u1ec3m \u0111\u00f3n c\u1ee7a t\u1eebng chuy\u1ebfn \u0111\u01b0\u1ee3c ph\u00e2n c\u00f4ng."}</p>
        </div>
        {selectedTrip && <div className="staff-ops-trip-summary"><strong>{selectedTrip.departureLocation} → {selectedTrip.arrivalLocation}</strong><span>{dateLabel(selectedTrip.departureTime)}</span></div>}
      </header>
      {error && <div className="staff-ops-error" role="alert">{error}</div>}
      {loading ? <div className="staff-ops-empty">Đang tải chuyến được phân công…</div> : trips.length === 0 ? <div className="staff-ops-empty">Bạn chưa được phân công chuyến nào.</div> : <>
        <div className="staff-ops-toolbar">
          <label>Chuyến xe<select value={tripId} onChange={(event) => setTripId(event.target.value)}>{trips.map((trip) => <option key={trip.id} value={trip.id}>{trip.departureLocation} → {trip.arrivalLocation} · {dateLabel(trip.departureTime)}</option>)}</select></label>
          <label>Điểm đón<select value={stopId} onChange={(event) => setStopId(event.target.value)}><option value="">Tất cả điểm đón</option>{stops.map((stop) => <option key={stop.id} value={stop.id}>{stop.sequenceNumber}. {stop.name}</option>)}</select></label>
          <label className="staff-ops-search">Tìm hành khách<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nhập tên, số điện thoại, mã vé hoặc ghế" /></label>
        </div>
        <div className="staff-ops-stats"><span>{visiblePassengers.length} hành khách</span><span>{checkedInCount} đã check-in / {passengers.length} vé</span>{selectedStop && <span>Điểm đón: {selectedStop.name}</span>}</div>
        {visiblePassengers.length === 0 ? <div className="staff-ops-empty">Kh&#244;ng t&#236;m th&#7845;y h&#224;nh kh&#225;ch ph&#249; h&#7907;p v&#7899;i b&#7897; l&#7885;c</div> : <div className="staff-ops-list">{visiblePassengers.map((person) => <article className="staff-ops-person" key={person.ticketId}>
          <div className="staff-ops-person-main"><div className="staff-ops-avatar">{(person.passengerName || "?").slice(0, 1)}</div><div><h2>{person.passengerName}</h2><p>{person.passengerPhone || "Chưa có số điện thoại"} · Ghế {person.seatNumber || "—"}</p><small>Mã vé {person.ticketCode || "—"} · Đón: {person.pickupLocation || "Chưa xác định"} · Trả: {person.dropoffLocation || "Chưa xác định"}</small></div></div>
          {checkIn && <button className={`staff-ops-checkin ${person.checkedIn ? "done" : ""}`} type="button" disabled={savingId === person.ticketId || person.status === "CANCELLED"} onClick={() => toggleCheckIn(person)}>{savingId === person.ticketId ? "Đang lưu…" : person.checkedIn ? "Đã check-in · Hoàn tác" : "Xác nhận lên xe"}</button>}
          {!checkIn && <span className={`staff-ops-badge ${person.checkedIn ? "done" : ""}`}>{person.checkedIn ? "Đã check-in" : "Chưa check-in"}</span>}
        </article>)}</div>}
      </>}
    </section>
  );
}

