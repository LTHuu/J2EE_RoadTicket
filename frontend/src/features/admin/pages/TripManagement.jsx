import AdminCrudPage from "../components/AdminCrudPage";
import { adminApi } from "../api";

function formatDateTime(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function TripManagement() {
  return (
    <AdminCrudPage
      title="Quản lý chuyến đi"
      description="Quản lý tuyến, xe phục vụ, lịch trình và giá vé."
      resource={adminApi.trips}
      searchFields={["departureLocation", "arrivalLocation", "licensePlate", "vehicleName", "status"]}
      fields={[
        { name: "routeId", label: "ID tuyến", type: "number", required: true, min: 1 },
        { name: "vehicleId", label: "ID xe", type: "number", required: true, min: 1 },
        { name: "departureTime", label: "Thời gian khởi hành", type: "datetime-local", required: true },
        { name: "arrivalTime", label: "Thời gian đến", type: "datetime-local", required: true },
        { name: "ticketPrice", label: "Giá vé", type: "number", required: true, min: 0, step: "1000" },
        {
          name: "status",
          label: "Trạng thái",
          required: true,
          defaultValue: "SCHEDULED",
          options: ["SCHEDULED", "BOARDING", "DEPARTED", "COMPLETED", "CANCELLED"],
        },
      ]}
      columns={[
        { key: "id", label: "ID" },
        {
          key: "routeId",
          label: "Tuyến",
          render: (item) =>
            item.departureLocation || item.arrivalLocation
              ? `${item.departureLocation || "-"} → ${item.arrivalLocation || "-"}`
              : `#${item.routeId}`,
        },
        { key: "licensePlate", label: "Biển số" },
        { key: "vehicleName", label: "Xe" },
        { key: "departureTime", label: "Khởi hành", render: (item) => formatDateTime(item.departureTime) },
        { key: "arrivalTime", label: "Đến", render: (item) => formatDateTime(item.arrivalTime) },
        {
          key: "ticketPrice",
          label: "Giá vé",
          render: (item) =>
            new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(item.ticketPrice || 0),
        },
        { key: "status", label: "Trạng thái" },
      ]}
      transformPayload={(form) => ({
        routeId: Number(form.routeId),
        vehicleId: Number(form.vehicleId),
        departureTime: form.departureTime,
        arrivalTime: form.arrivalTime,
        ticketPrice: Number(form.ticketPrice),
        status: form.status,
      })}
    />
  );
}
