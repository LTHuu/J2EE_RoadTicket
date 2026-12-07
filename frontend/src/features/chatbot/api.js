import { getAuthSession } from "../auth/api.js";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
).replace(/\/+$/, "");

export async function sendChatMessage(message) {
  const session = getAuthSession();
  if (session?.role !== "CUSTOMER" || !session.accessToken) {
    throw new Error("Bạn cần đăng nhập bằng tài khoản khách hàng để sử dụng chatbot.");
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.accessToken}`,
      },
      body: JSON.stringify({ message }),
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
    if (response.status === 401) {
      throw new Error("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.");
    }
    if (response.status === 403) {
      throw new Error("Chatbot chỉ dành cho tài khoản khách hàng.");
    }
    throw new Error(
      result?.detail ||
        result?.message ||
        result?.error ||
        "Không thể nhận phản hồi từ chatbot. Vui lòng thử lại.",
    );
  }

  if (typeof result?.answer !== "string") {
    throw new Error("Máy chủ trả về phản hồi chatbot không hợp lệ.");
  }

  return result;
}
