import { useEffect, useState } from "react";
import {
  deleteCompanyRoute,
  deleteCompanyRouteStopPoint,
  fetchCompanyRoutes,
  fetchCompanyRouteStopPoints,
  postCompanyRoute,
  postCompanyRouteStopPoint,
  putCompanyRoute,
  putCompanyRouteStopPoint,
} from "../api";

const emptyRoute = {
  departureLocation: "",
  arrivalLocation: "",
  distanceKm: "",
  estimatedDurationMinutes: "",
  active: true,
};

const emptyStop = { name: "", address: "", sequenceNumber: 1, active: true };

export default function CompanyRoutesPage() {
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [stops, setStops] = useState([]);
  const [routeForm, setRouteForm] = useState(emptyRoute);
  const [stopForm, setStopForm] = useState(emptyStop);
  const [editingRoute, setEditingRoute] = useState(null);
  const [editingStop, setEditingStop] = useState(null);
  const [error, setError] = useState("");

  async function loadRoutes() {
    try {
      setError("");
      setRoutes(await fetchCompanyRoutes());
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  async function loadStops(route) {
    setSelectedRoute(route);
    setEditingStop(null);
    setStopForm(emptyStop);
    try {
      setStops(await fetchCompanyRouteStopPoints(route.id));
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  useEffect(() => {
    loadRoutes();
  }, []);

  async function submitRoute(event) {
    event.preventDefault();
    const payload = {
      ...routeForm,
      distanceKm: routeForm.distanceKm ? Number(routeForm.distanceKm) : null,
      estimatedDurationMinutes: routeForm.estimatedDurationMinutes
        ? Number(routeForm.estimatedDurationMinutes)
        : null,
    };
    try {
      if (editingRoute) {
        await putCompanyRoute(editingRoute.id, payload);
      } else {
        await postCompanyRoute(payload);
      }
      setRouteForm(emptyRoute);
      setEditingRoute(null);
      await loadRoutes();
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  async function submitStop(event) {
    event.preventDefault();
    if (!selectedRoute) return;
    try {
      const payload = { ...stopForm, sequenceNumber: Number(stopForm.sequenceNumber) };
      if (editingStop) {
        await putCompanyRouteStopPoint(selectedRoute.id, editingStop.id, payload);
      } else {
        await postCompanyRouteStopPoint(selectedRoute.id, payload);
      }
      setStopForm(emptyStop);
      setEditingStop(null);
      await loadStops(selectedRoute);
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  async function removeRoute(route) {
    if (!window.confirm(`Xóa tuyến ${route.departureLocation} → ${route.arrivalLocation}?`)) return;
    try {
      await deleteCompanyRoute(route.id);
      if (selectedRoute?.id === route.id) {
        setSelectedRoute(null);
        setStops([]);
      }
      await loadRoutes();
    } catch (removeError) {
      setError(removeError.message);
    }
  }

  async function removeStop(stop) {
    if (!window.confirm(`Xóa điểm dừng ${stop.name}?`)) return;
    try {
      await deleteCompanyRouteStopPoint(selectedRoute.id, stop.id);
      await loadStops(selectedRoute);
    } catch (removeError) {
      setError(removeError.message);
    }
  }

  return (
    <section style={{ maxWidth: "1100px", margin: "32px auto", padding: "24px" }}>
      <h1>Quản lý tuyến đường & điểm dừng</h1>
      {error && <p role="alert" style={{ color: "#b91c1c" }}>{error}</p>}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
        <div>
          <h2>Tuyến</h2>
          <form onSubmit={submitRoute} style={{ display: "grid", gap: "10px", marginBottom: "20px" }}>
            <input placeholder="Điểm xuất phát" value={routeForm.departureLocation} onChange={(event) => setRouteForm({ ...routeForm, departureLocation: event.target.value })} required />
            <input placeholder="Điểm đến" value={routeForm.arrivalLocation} onChange={(event) => setRouteForm({ ...routeForm, arrivalLocation: event.target.value })} required />
            <input type="number" step="0.01" placeholder="Quãng đường (km)" value={routeForm.distanceKm} onChange={(event) => setRouteForm({ ...routeForm, distanceKm: event.target.value })} />
            <input type="number" placeholder="Thời gian dự kiến (phút)" value={routeForm.estimatedDurationMinutes} onChange={(event) => setRouteForm({ ...routeForm, estimatedDurationMinutes: event.target.value })} />
            <label><input type="checkbox" checked={routeForm.active} onChange={(event) => setRouteForm({ ...routeForm, active: event.target.checked })} /> Đang hoạt động</label>
            <button type="submit">{editingRoute ? "Cập nhật tuyến" : "Thêm tuyến"}</button>
          </form>
          {routes.map((route) => (
            <article key={route.id} style={{ border: "1px solid #e2e8f0", padding: "12px", marginBottom: "8px" }}>
              <button type="button" onClick={() => loadStops(route)} style={{ border: 0, background: "transparent", fontWeight: 700 }}>
                {route.departureLocation} → {route.arrivalLocation}
              </button>
              <div>
                <button type="button" onClick={() => { setEditingRoute(route); setRouteForm({ departureLocation: route.departureLocation, arrivalLocation: route.arrivalLocation, distanceKm: route.distanceKm || "", estimatedDurationMinutes: route.estimatedDurationMinutes || "", active: route.active }); }}>Sửa</button>
                <button type="button" onClick={() => removeRoute(route)}>Xóa</button>
              </div>
            </article>
          ))}
        </div>
        <div>
          <h2>Điểm dừng {selectedRoute ? `- ${selectedRoute.departureLocation} → ${selectedRoute.arrivalLocation}` : ""}</h2>
          {selectedRoute ? (
            <>
              <form onSubmit={submitStop} style={{ display: "grid", gap: "10px", marginBottom: "20px" }}>
                <input placeholder="Tên điểm dừng" value={stopForm.name} onChange={(event) => setStopForm({ ...stopForm, name: event.target.value })} required />
                <input placeholder="Địa chỉ" value={stopForm.address} onChange={(event) => setStopForm({ ...stopForm, address: event.target.value })} required />
                <input type="number" min="1" placeholder="Thứ tự" value={stopForm.sequenceNumber} onChange={(event) => setStopForm({ ...stopForm, sequenceNumber: event.target.value })} required />
                <label><input type="checkbox" checked={stopForm.active} onChange={(event) => setStopForm({ ...stopForm, active: event.target.checked })} /> Đang hoạt động</label>
                <button type="submit">{editingStop ? "Cập nhật điểm dừng" : "Thêm điểm dừng"}</button>
              </form>
              {stops.map((stop) => (
                <article key={stop.id} style={{ border: "1px solid #e2e8f0", padding: "10px", marginBottom: "8px" }}>
                  <strong>{stop.sequenceNumber}. {stop.name}</strong>
                  <div>{stop.address}</div>
                  <button type="button" onClick={() => { setEditingStop(stop); setStopForm({ name: stop.name, address: stop.address, sequenceNumber: stop.sequenceNumber, active: stop.active }); }}>Sửa</button>
                  <button type="button" onClick={() => removeStop(stop)}>Xóa</button>
                </article>
              ))}
            </>
          ) : <p>Chọn một tuyến để quản lý điểm dừng.</p>}
        </div>
      </div>
    </section>
  );
}
