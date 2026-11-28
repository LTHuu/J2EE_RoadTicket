const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
const BASE_ENDPOINT = `${API_BASE_URL}/api/bus-companies`;
const API_COMPANY_OP_BASE = `${API_BASE_URL}/api/company`;

function getHeaders() {
  const headers = {
    'Content-Type': 'application/json',
  };
  const token =
    localStorage.getItem('accessToken') ||
    localStorage.getItem('token') ||
    JSON.parse(localStorage.getItem('authSession') || 'null')?.token;

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function handleResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Yêu cầu thất bại');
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
export const getBusCompanyRoutes = async (id) => {
  const response = await fetch(`${BASE_ENDPOINT}/${id}/routes`, {
    method: 'GET',
    headers: getHeaders(),
  });
  return handleResponse(response);
};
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
};