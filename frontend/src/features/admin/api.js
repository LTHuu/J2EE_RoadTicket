const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
).replace(/\/+$/, "");
const AUTH_SESSION_KEY = "roadticket-auth";

async function request(path, options = {}) {
  let response;

  try {
    const storedSession = localStorage.getItem(AUTH_SESSION_KEY);
    const session = storedSession ? JSON.parse(storedSession) : null;
    const isMultipart = typeof FormData !== "undefined" && options.body instanceof FormData;
    const headers = {
      ...(!isMultipart ? { "Content-Type": "application/json" } : {}),
      ...(session?.accessToken
        ? { Authorization: `Bearer ${session.accessToken}` }
        : {}),
      ...options.headers,
    };
    if (isMultipart) delete headers["Content-Type"];

    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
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
    throw new Error(body?.message || body?.detail || body?.error || "Đã xảy ra lỗi.");
  }
  return body;
}

const read = (path) => request(path);
const create = (path, data) => request(path, { method: "POST", body: JSON.stringify(data) });
const update = (path, id, data) => request(`${path}/${id}`, { method: "PUT", body: JSON.stringify(data) });
const patch = (path, id, data) => request(`${path}/${id}`, { method: "PATCH", body: JSON.stringify(data) });
const remove = (path, id) => request(`${path}/${id}`, { method: "DELETE" });

export const adminApi = {
  users: {
    list: () => read("/api/users"),
    create: (data) => create("/api/users", data),
    update: (id, data) => update("/api/users", id, data),
    updateRole: (id, role) =>
  patch("/api/users", `${id}/role`, { role }),
    delete: (id) => remove("/api/users", id),
  },
  userCompanies: {
    list: () => read("/api/ubcoms"),
    create: (data) => create("/api/ubcoms", data),
    update: (id, data) => update("/api/ubcoms", id, data),
    delete: (id) => remove("/api/ubcoms", id),
  },
  companies: {
    list: () => read("/api/bus-companies"),
    create: (data) => create("/api/bus-companies", data),
    update: (id, data) => update("/api/bus-companies", id, data),
    uploadImage: (id, imageType, file) => {
      const formData = new FormData();
      formData.append("file", file);
      return request(`/api/bus-companies/${id}/images/${imageType}`, {
        method: "POST",
        body: formData,
      });
    },
    delete: (id) => remove("/api/bus-companies", id),
  },
  trips: {
    list: () => read("/api/trips"),
    create: (data) => create("/api/trips", data),
    update: (id, data) => update("/api/trips", id, data),
    delete: (id) => remove("/api/trips", id),
  },
  vehicles: {
    list: () => read("/api/vehicles"),
    create: (data) => create("/api/vehicles", data),
    update: (id, data) => update("/api/vehicles", id, data),
    delete: (id) => remove("/api/vehicles", id),
  },
};