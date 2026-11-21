import AdminCrudPage from "../components/AdminCrudPage";
import { adminApi } from "../api";

export default function VehicleManagement() {
  return (
    <AdminCrudPage
      title="Quản lý phương tiện"
      description="Quản lý xe, loại xe, sức chứa và trạng thái hoạt động."
      resource={adminApi.vehicles}
      searchFields={["licensePlate", "name", "busCompanyName", "type"]}
      fields={[
        { name: "busCompanyId", label: "ID nhà xe", type: "number", required: true, min: 1 },
        { name: "licensePlate", label: "Biển số xe", required: true },
        { name: "name", label: "Tên xe" },
        {
          name: "type",
          label: "Loại xe",
          required: true,
          defaultValue: "SEATER",
          options: ["SEATER", "SLEEPER", "LIMOUSINE"],
        },
        { name: "seatCapacity", label: "Sức chứa", type: "number", required: true, min: 1 },
        { name: "active", label: "Đang hoạt động", type: "checkbox", defaultValue: true },
      ]}
      columns={[
        { key: "id", label: "ID" },
        { key: "licensePlate", label: "Biển số" },
        { key: "name", label: "Tên xe" },
        { key: "busCompanyName", label: "Nhà xe" },
        { key: "type", label: "Loại xe" },
        { key: "seatCapacity", label: "Số ghế" },
        {
          key: "active",
          label: "Trạng thái",
          render: (item) => (
            <span className={`admin-status ${item.active ? "" : "inactive"}`}>
              {item.active ? "Hoạt động" : "Tạm dừng"}
            </span>
          ),
        },
      ]}
      transformPayload={(form) => ({
        busCompanyId: Number(form.busCompanyId),
        licensePlate: form.licensePlate,
        name: form.name,
        type: form.type,
        seatCapacity: Number(form.seatCapacity),
        active: Boolean(form.active),
      })}
    />
  );
}
