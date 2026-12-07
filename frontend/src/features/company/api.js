const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080')
  .replace(/\/+$/, '');
const BASE_ENDPOINT = `${API_BASE_URL}/api/bus-companies`;
const API_COMPANY_OP_BASE = `${API_BASE_URL}/api/company`;

export const resolveCompanyImageUrl = (imageUrl) => {
  if (!imageUrl) return '';
  if (imageUrl.startsWith('/uploads/')) return `${API_BASE_URL}${imageUrl}`;
  return imageUrl;
};

function getHeaders() {
  const headers = {
    'Content-Type': 'application/json',
  };
  let session = null;
  try {
    session = JSON.parse(
      localStorage.getItem('roadticket-auth') ||
      localStorage.getItem('authSession') ||
      'null'
    );
  } catch {
    session = null;
  }
  const token =
    localStorage.getItem('accessToken') ||
    localStorage.getItem('token') ||
    session?.accessToken ||
    session?.token;

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function handleResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || data.detail || 'Yêu cầu thất bại');
    error.response = { status: response.status, data };
    throw error;
  }
  return data;
}

const withCompanyId = (url, companyId) => {
  if (!companyId) return url;
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}companyId=${companyId}`;
};

const fetchJson = (url, options = {}) =>
  fetch(url, { ...options, headers: { ...getHeaders(), ...options.headers } })
    .then(handleResponse);

const ubComEndpoint = `${API_BASE_URL}/api/ubcoms`;
const tripStaffEndpoint = `${API_BASE_URL}/api/trip-staff`;

export const getUserCompanyLinks = () =>
  fetchJson(`${ubComEndpoint}/my`);

export const getCompanyStaff = () =>
  fetchJson(`${API_COMPANY_OP_BASE}/staff-members`);

export const getCompanyVehicles = (companyId) =>
  fetchJson(`${API_COMPANY_OP_BASE}/vehicles`).then((vehicles) =>
    (Array.isArray(vehicles) ? vehicles : []).filter(
      (vehicle) => companyId == null || vehicle.busCompanyId === companyId
    )
  );

export const getCompanyStatistics = () =>
  fetchJson(`${API_COMPANY_OP_BASE}/statistics`);

export const getMyBusCompanyProfile = () =>
  fetchJson(`${API_COMPANY_OP_BASE}/profile`);

export const updateMyBusCompanyProfile = (payload) =>
  fetchJson(`${API_COMPANY_OP_BASE}/profile`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const getCompanyVehicleSeats = (vehicleId) =>
  fetchJson(`${API_COMPANY_OP_BASE}/vehicles/${vehicleId}/seats`);

export const syncCompanyVehicleSeats = (vehicleId) =>
  fetchJson(`${API_COMPANY_OP_BASE}/vehicles/${vehicleId}/seats/sync`, {
    method: 'POST',
  });

export const updateCompanyVehicleSeat = (vehicleId, seatId, payload) =>
  fetchJson(`${API_COMPANY_OP_BASE}/vehicles/${vehicleId}/seats/${seatId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const createCompanyVehicle = (payload) =>
  fetchJson(`${API_COMPANY_OP_BASE}/vehicles`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateCompanyVehicle = (id, payload) =>
  fetchJson(`${API_COMPANY_OP_BASE}/vehicles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const getCompanyTrips = (companyId) =>
  Promise.all([
    fetchJson(`${API_BASE_URL}/api/trips`),
    getCompanyVehicles(companyId),
  ]).then(([trips, vehicles]) => {
    const companyVehicleIds = new Set(vehicles.map((vehicle) => vehicle.id));
    return (Array.isArray(trips) ? trips : []).filter((trip) =>
      companyVehicleIds.has(trip.vehicleId)
    );
  });

export const getCompanyTripStaff = (companyId) =>
  fetchJson(tripStaffEndpoint).then((assignments) =>
    (Array.isArray(assignments) ? assignments : []).filter(
      (assignment) => assignment.companyId === companyId
    )
  );

export const createTripStaff = (payload) =>
  fetchJson(tripStaffEndpoint, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateTripStaff = (id, payload) =>
  fetchJson(`${tripStaffEndpoint}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteTripStaff = (id) =>
  fetchJson(`${tripStaffEndpoint}/${id}`, { method: 'DELETE' });

// ==========================================
// 1. API Danh sách & Hồ sơ Nhà xe
// ==========================================

export const getAllBusCompanies = async (params = {}) => {
  const query = new URLSearchParams(params).toString();
  const url = query ? `${BASE_ENDPOINT}?${query}` : BASE_ENDPOINT;
  const response = await fetch(url, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
};

export const getBusCompanyById = async (id) => {
  const response = await fetch(`${BASE_ENDPOINT}/${id}`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
};

export const updateBusCompanyProfile = async (id, payload) => {
  const response = await fetch(`${BASE_ENDPOINT}/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
};

// ==========================================
// 2. API Điều hành chuyến & Phân vé theo ghế
// ==========================================

export const fetchCompanyTrips = (date, companyId) =>
  fetch(withCompanyId(`${API_COMPANY_OP_BASE}/trips?date=${date}`, companyId), {
    headers: getHeaders(),
  }).then(handleResponse);

export const fetchTripSeatMap = (tripId, companyId) =>
  fetch(withCompanyId(`${API_COMPANY_OP_BASE}/trips/${tripId}/seat-map`, companyId), {
    headers: getHeaders(),
  }).then(handleResponse);

export const postAssignSeat = (tripId, payload, companyId) =>
  fetch(withCompanyId(`${API_COMPANY_OP_BASE}/trips/${tripId}/assign-seat`, companyId), {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(payload),
  }).then(handleResponse);

export const putMoveSeat = (ticketId, targetSeatId, companyId) =>
  fetch(withCompanyId(`${API_COMPANY_OP_BASE}/tickets/${ticketId}/move-seat`, companyId), {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify({ targetSeatId }),
  }).then(handleResponse);

export const deleteCompanyTicket = (ticketId, companyId) =>
  fetch(withCompanyId(`${API_COMPANY_OP_BASE}/tickets/${ticketId}`, companyId), {
    method: 'DELETE',
    headers: getHeaders(),
  }).then(handleResponse);

export const fetchTripFormOptions = (companyId) =>
  fetch(withCompanyId(`${API_COMPANY_OP_BASE}/trip-options`, companyId), {
    headers: getHeaders(),
  }).then(handleResponse);

export const postCreateTrip = (payload, companyId) =>
  fetch(withCompanyId(`${API_COMPANY_OP_BASE}/trips`, companyId), {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(payload),
  }).then(handleResponse);

export const putUpdateCompanyTrip = (tripId, payload, companyId) =>
  fetch(withCompanyId(`${API_COMPANY_OP_BASE}/trips/${tripId}`, companyId), {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(payload),
  }).then(handleResponse);
export const getBusCompanyRoutes = async (id) => {
  const response = await fetch(`${BASE_ENDPOINT}/${id}/routes`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
};

export const fetchCompanyRoutes = (companyId) =>
  fetch(withCompanyId(`${API_COMPANY_OP_BASE}/routes`, companyId), {
    headers: getHeaders(),
  }).then(handleResponse);

export const postCompanyRoute = (payload, companyId) =>
  fetch(withCompanyId(`${API_COMPANY_OP_BASE}/routes`, companyId), {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(payload),
  }).then(handleResponse);

export const putCompanyRoute = (routeId, payload, companyId) =>
  fetch(withCompanyId(`${API_COMPANY_OP_BASE}/routes/${routeId}`, companyId), {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(payload),
  }).then(handleResponse);

export const deleteCompanyRoute = (routeId, companyId) =>
  fetch(withCompanyId(`${API_COMPANY_OP_BASE}/routes/${routeId}`, companyId), {
    method: 'DELETE',
    headers: getHeaders(),
  }).then(handleResponse);

export const fetchCompanyRouteStopPoints = (routeId, companyId) =>
  fetch(withCompanyId(`${API_COMPANY_OP_BASE}/routes/${routeId}/stop-points`, companyId), {
    headers: getHeaders(),
  }).then(handleResponse);

export const postCompanyRouteStopPoint = (routeId, payload, companyId) =>
  fetch(withCompanyId(`${API_COMPANY_OP_BASE}/routes/${routeId}/stop-points`, companyId), {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(payload),
  }).then(handleResponse);

export const putCompanyRouteStopPoint = (routeId, stopPointId, payload, companyId) =>
  fetch(withCompanyId(`${API_COMPANY_OP_BASE}/routes/${routeId}/stop-points/${stopPointId}`, companyId), {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(payload),
  }).then(handleResponse);

export const deleteCompanyRouteStopPoint = (routeId, stopPointId, companyId) =>
  fetch(withCompanyId(`${API_COMPANY_OP_BASE}/routes/${routeId}/stop-points/${stopPointId}`, companyId), {
    method: 'DELETE',
    headers: getHeaders(),
  }).then(handleResponse);
export default {
  getAllBusCompanies,
  getBusCompanyById,
  updateBusCompanyProfile,
  fetchCompanyTrips,
  fetchTripSeatMap,
  postAssignSeat,
  putMoveSeat,
  deleteCompanyTicket,
  fetchTripFormOptions,
  postCreateTrip,
  putUpdateCompanyTrip,
};