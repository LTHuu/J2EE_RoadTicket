const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
).replace(/\/+$/, "");
const AUTH_SESSION_KEY = "roadticket-auth";

async function request(path, options = {}) {
  let response;

  try {
    const storedSession = localStorage.getItem(AUTH_SESSION_KEY);
    const session = storedSession ? JSON.parse(storedSession) : null;

    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.accessToken ?? ""}`,
        ...options.headers,
      },
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error("Không thể kết nối đến máy chủ. Vui lòng thử lại.");
    }
    throw error;
  }

  const responseText = await response.text();
  let body = null;

  if (responseText) {
    try {
      body = JSON.parse(responseText);
    } catch {
      body = { message: responseText };
    }
  }

  if (!response.ok) {
    throw new Error(
      body?.message ||
        body?.detail ||
        body?.error ||
        "Đã xảy ra lỗi. Vui lòng thử lại.",
    );
  }

  return body;
}

export function getMyAssignedTrips() {
  return request("/api/trips/my-assigned");
}

export function getTripStopPoints(tripId) {
  return request(`/api/trips/${tripId}/stop-points`);
}

export function getAssignedTripPassengers(tripId) {
  return request(`/api/trips/${tripId}/passengers`);
}

export function updatePassengerCheckIn(tripId, ticketId, checkedIn) {
  return request(`/api/trips/${tripId}/passengers/${ticketId}/check-in`, {
    method: "PATCH",
    body: JSON.stringify({ checkedIn }),
  });
}