import AdminCrudPage from "../components/AdminCrudPage";
import { adminApi } from "../api";
import { resolveCompanyImageUrl } from "../../company/api";

export default function CompanyManagement() {
  return (
    <AdminCrudPage
      title="Quản lý nhà xe"
      description="Quản lý thông tin doanh nghiệp và liên hệ của các nhà xe."
      resource={adminApi.companies}
      searchFields={["name", "code", "hotline", "email", "address", "status"]}
      fields={[
        { name: "name", label: "Tên nhà xe", required: true },
        { name: "code", label: "Mã nhà xe" },
        { name: "hotline", label: "Hotline" },
        { name: "email", label: "Email", type: "email" },
        { name: "address", label: "Địa chỉ", fullWidth: true },
        {
          name: "logoUrl",
          label: "Logo nhà xe",
          type: "image",
          imageType: "LOGO",
          resolveImageUrl: resolveCompanyImageUrl,
          fullWidth: true,
        },
        {
          name: "coverUrl",
          label: "Ảnh bìa nhà xe",
          type: "image",
          imageType: "COVER",
          resolveImageUrl: resolveCompanyImageUrl,
          fullWidth: true,
        },
        { name: "status", label: "Trạng thái", defaultValue: "ACTIVE", options: ["ACTIVE", "INACTIVE"] },
        { name: "description", label: "Mô tả", type: "textarea", fullWidth: true },
      ]}
      columns={[
        { key: "id", label: "ID" },
        { key: "name", label: "Tên nhà xe" },
        { key: "code", label: "Mã" },
        { key: "hotline", label: "Hotline" },
        { key: "email", label: "Email" },
        { key: "address", label: "Địa chỉ" },
        {
          key: "status",
          label: "Trạng thái",
          render: (item) => (
            <span className={`admin-status ${item.status === "INACTIVE" ? "inactive" : ""}`}>
              {item.status === "INACTIVE" ? "Ngừng hoạt động" : "Hoạt động"}
            </span>
          ),
        },
      ]}
    />
  );
}
