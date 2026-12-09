import { getAuthSession } from "../auth/api.js";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
).replace(/\/+$/, "");

async function request(path, { body, authenticated = false, method } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (authenticated) {
    const session = getAuthSession();
    if (session?.accessToken) {
      headers.Authorization = `Bearer ${session.accessToken}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: method || (body === undefined ? "GET" : "POST"),
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error("Không thể kết nối đến máy chủ. Vui lòng thử lại.");
    }
    throw error;
  }

  const responseText = await response.text();
  let result = null;
  if (responseText) {
    try {
      result = JSON.parse(responseText);
    } catch {
      result = { message: responseText };
    }
  }

  if (!response.ok) {
    throw new Error(
      result?.message ||
        result?.detail ||
        result?.error ||
        "Đã xảy ra lỗi. Vui lòng thử lại.",
    );
  }

  return result;
}

export function getPublicTrips() {
  return request("/api/trips/public/available");
}

export function getAvailableSeats(tripId) {
  return request(`/api/seats/available?tripId=${encodeURIComponent(tripId)}`);
}

export function getPublicTripStopPoints(tripId) {
  return request(`/api/trips/public/${encodeURIComponent(tripId)}/stop-points`);
}

export function checkoutBooking(details) {
  return request("/api/bookings/checkout", {
    body: details,
    authenticated: true,
  });
}

export function getMyBookings() {
  return request("/api/bookings/my", { authenticated: true });
}

export function cancelMyBooking(bookingId) {
  return request(`/api/bookings/${bookingId}`, {
    method: "DELETE",
    authenticated: true,
  });
}

// Backend tạo URL ký số; frontend chỉ điều hướng sang VNPAY, không giữ secret key.
export function createVnpayPayment(bookingId, bookingCode) {
  return request("/api/payment/vnpay/create", {
    body: { bookingId, bookingCode },
  });
}

// Mã booking ngẫu nhiên được dùng để tra trạng thái sau khi khách quay về từ cổng thanh toán.
export function getVnpayPaymentStatus(bookingCode) {
  return request(`/api/payment/vnpay/status?bookingCode=${encodeURIComponent(bookingCode)}`);
}
