const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
const BASE_ENDPOINT = `${API_BASE_URL}/api/bus-companies`;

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

export default {
  getAllBusCompanies,
  getBusCompanyById,
  updateBusCompanyProfile,
};


const API_COMPANY_OP_BASE = 'http://localhost:8080/api/company';

const getCompanyOpHeaders = () => {
  const token = localStorage.getItem('token') || localStorage.getItem('accessToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const handleCompanyOpResponse = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Thao tác thất bại');
  return data;
};

export const fetchCompanyTrips = (date) =>
  fetch(`${API_COMPANY_OP_BASE}/trips?date=${date}`, {
    headers: getCompanyOpHeaders(),
  }).then(handleCompanyOpResponse);

export const fetchTripSeatMap = (tripId) =>
  fetch(`${API_COMPANY_OP_BASE}/trips/${tripId}/seat-map`, {
    headers: getCompanyOpHeaders(),
  }).then(handleCompanyOpResponse);

export const postAssignSeat = (tripId, payload) =>
  fetch(`${API_COMPANY_OP_BASE}/trips/${tripId}/assign-seat`, {
    method: 'POST',
    headers: getCompanyOpHeaders(),
    body: JSON.stringify(payload),
  }).then(handleCompanyOpResponse);

export const putMoveSeat = (ticketId, targetSeatId) =>
  fetch(`${API_COMPANY_OP_BASE}/tickets/${ticketId}/move-seat`, {
    method: 'PUT',
    headers: getCompanyOpHeaders(),
    body: JSON.stringify({ targetSeatId }),
  }).then(handleCompanyOpResponse);

export const deleteCompanyTicket = (ticketId) =>
  fetch(`${API_COMPANY_OP_BASE}/tickets/${ticketId}`, {
    method: 'DELETE',
    headers: getCompanyOpHeaders(),
  }).then(handleCompanyOpResponse);