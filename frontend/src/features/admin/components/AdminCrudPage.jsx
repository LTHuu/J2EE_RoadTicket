import { useEffect, useMemo, useState } from "react";
import "./admin.css";

function emptyFromFields(fields) {
  return fields.reduce((values, field) => {
    values[field.name] =
      field.defaultValue !== undefined ? field.defaultValue : "";
    return values;
  }, {});
}

function formatValue(value) {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "boolean") return value ? "Đang hoạt động" : "Tạm dừng";
  return String(value);
}

export default function AdminCrudPage({
  title,
  description,
  resource,
  fields,
  columns,
  searchFields,
  transformPayload,
  extraActions,
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(() => emptyFromFields(fields));
  const [imageFiles, setImageFiles] = useState({});
  const [imagePreviews, setImagePreviews] = useState({});
  const [submitting, setSubmitting] = useState(false);

  async function fetchItems() {
    try {
      setLoading(true);
      setError("");
      const data = await resource.list();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Không thể tải dữ liệu.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchItems();
  }, []);

  useEffect(() => {
    const previews = Object.fromEntries(
      Object.entries(imageFiles).map(([fieldName, file]) => [
        fieldName,
        URL.createObjectURL(file),
      ]),
    );
    setImagePreviews(previews);
    return () => Object.values(previews).forEach((preview) => URL.revokeObjectURL(preview));
  }, [imageFiles]);

  const filteredItems = useMemo(() => {
    const search = keyword.trim().toLowerCase();
    if (!search) return items;
    return items.filter((item) =>
      searchFields.some((field) =>
        String(item[field] ?? "").toLowerCase().includes(search)
      )
    );
  }, [items, keyword, searchFields]);

  function openCreate() {
    setForm(emptyFromFields(fields));
    setImageFiles({});
    setError("");
    setModal({ mode: "create" });
  }

  function openEdit(item) {
    const values = {};
    fields.forEach((field) => {
      values[field.name] =
        item[field.name] !== null && item[field.name] !== undefined
          ? item[field.name]
          : "";
    });
    setImageFiles({});
    setError("");
    setForm(values);
    setModal({ mode: "edit", item });
  }

  function closeModal() {
    if (!submitting) {
      setModal(null);
      setImageFiles({});
    }
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleImageChange(event, fieldName) {
    const file = event.target.files?.[0];
    setImageFiles((current) => {
      const next = { ...current };
      if (file) next[fieldName] = file;
      else delete next[fieldName];
      return next;
    });
  }

  function upsertItem(item) {
    setItems((current) => (
      current.some((existing) => existing.id === item.id)
        ? current.map((existing) => existing.id === item.id ? { ...existing, ...item } : existing)
        : [item, ...current]
    ));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    let savedItem = null;
    try {
      setSubmitting(true);
      setError("");
      const payload = transformPayload
        ? transformPayload(form, modal.mode)
        : Object.fromEntries(
            Object.entries(form).map(([key, value]) => [
              key,
              value === "" ? null : value,
            ])
          );
      if (modal.mode === "create") {
        savedItem = await resource.create(payload);
        upsertItem(savedItem);
        setModal({ mode: "edit", item: savedItem });
      } else {
        savedItem = await resource.update(modal.item.id, payload);
        upsertItem(savedItem);
      }

      for (const field of fields.filter((item) => item.type === "image")) {
        const file = imageFiles[field.name];
        if (!file) continue;
        if (!resource.uploadImage) {
          throw new Error("Chức năng tải ảnh chưa được cấu hình.");
        }
        savedItem = await resource.uploadImage(
          savedItem.id,
          field.imageType,
          file,
        );
        upsertItem(savedItem);
        setForm((current) => ({ ...current, ...savedItem }));
        setModal({ mode: "edit", item: savedItem });
      }

      setImageFiles({});
      setModal(null);
    } catch (err) {
      if (savedItem) {
        upsertItem(savedItem);
        setForm((current) => ({ ...current, ...savedItem }));
        setModal({ mode: "edit", item: savedItem });
      }
      setError(err.message || "Không thể lưu dữ liệu.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(item) {
    const label =
      item.name ||
      item.username ||
      item.licensePlate ||
      item.ticketCode ||
      item.id;
    if (!window.confirm(`Bạn có chắc chắn muốn xóa "${label}"?`)) return;
    try {
      await resource.delete(item.id);
      setItems((current) => current.filter((value) => value.id !== item.id));
    } catch (err) {
      window.alert(err.message || "Không thể xóa dữ liệu.");
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div><h1>{title}</h1><p>{description}</p></div>
        <button type="button" className="admin-primary-btn" onClick={openCreate}>
          + Thêm mới
        </button>
      </div>
      <div className="admin-toolbar">
        <input type="text" placeholder="Tìm kiếm..." value={keyword}
          onChange={(event) => setKeyword(event.target.value)} />
        <button type="button" className="admin-refresh-btn" onClick={fetchItems} disabled={loading}>
          Làm mới
        </button>
      </div>
      <div className="admin-content">
        {loading ? (
          <div className="admin-message">Đang tải dữ liệu...</div>
        ) : error ? (
          <div className="admin-error">
            <p>{error}</p><button type="button" onClick={fetchItems}>Thử lại</button>
          </div>
        ) : (
          <>
            <div className="admin-result-count">
              Hiển thị {filteredItems.length} / {items.length} bản ghi
            </div>
            {filteredItems.length === 0 ? (
              <div className="admin-empty">Không tìm thấy dữ liệu.</div>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      {columns.map((column) => <th key={column.key}>{column.label}</th>)}
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item) => (
                      <tr key={item.id}>
                        {columns.map((column) => (
                          <td key={column.key} className={column.className || ""}>
                            {column.render ? column.render(item) : formatValue(item[column.key])}
                          </td>
                        ))}
                        <td>
                          <div className="admin-actions">
                            {extraActions?.(item, setItems, fetchItems)}
                            <button type="button" className="admin-action-btn edit" onClick={() => openEdit(item)}>Sửa</button>
                            <button type="button" className="admin-action-btn delete" onClick={() => handleDelete(item)}>Xóa</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
      {modal && (
        <div className="admin-modal-overlay" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeModal();
        }}>
          <form className="admin-modal" onSubmit={handleSubmit}>
            <div className="admin-modal-header">
              <div>
                <span className="admin-modal-eyebrow">{modal.mode === "create" ? "TẠO MỚI" : "CẬP NHẬT"}</span>
                <h2>{modal.mode === "create" ? `Thêm ${title.toLowerCase()}` : `Sửa ${title.toLowerCase()}`}</h2>
              </div>
              <button type="button" className="admin-modal-close" onClick={closeModal} aria-label="Đóng">&times;</button>
            </div>
            <div className="admin-modal-body">
              {error && <div className="admin-modal-error">{error}</div>}
              <div className="admin-form-grid">
                {fields.map((field) => (
                  <label key={field.name} className={`admin-form-field ${field.fullWidth ? "full-width" : ""}`}>
                    <span>{field.label}</span>
                    {field.type === "textarea" ? (
                      <textarea name={field.name} value={form[field.name]} onChange={handleChange} required={field.required || (modal.mode === "create" && field.requiredOnCreate)} placeholder={field.placeholder} />
                    ) : field.type === "image" ? (
                      <>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/gif,image/webp"
                          onChange={(event) => handleImageChange(event, field.name)}
                        />
                        <small>Chọn ảnh PNG, JPEG, GIF hoặc WebP; tối đa 5 MB.</small>
                        {imageFiles[field.name] && (
                          <small>
                            Đang chọn: {imageFiles[field.name].name}.
                          </small>
                        )}
                        {form[field.name] && (
                          <img
                            className="admin-image-preview"
                            src={imagePreviews[field.name] || (field.resolveImageUrl
                              ? field.resolveImageUrl(form[field.name])
                              : form[field.name])}
                            alt={`${imageFiles[field.name] ? "Ảnh đang chọn" : "Ảnh hiện tại"}: ${field.label}`}
                          />
                        )}
                        {!form[field.name] && imagePreviews[field.name] && (
                          <img
                            className="admin-image-preview"
                            src={imagePreviews[field.name]}
                            alt={`Ảnh đang chọn: ${field.label}`}
                          />
                        )}
                      </>
                    ) : field.options ? (
                      <select name={field.name} value={form[field.name]} onChange={handleChange} required={field.required || (modal.mode === "create" && field.requiredOnCreate)}>
                        <option value="">-- Chọn --</option>
                        {field.options.map((option) => (
                          <option key={typeof option === "string" ? option : option.value}
                            value={typeof option === "string" ? option : option.value}>
                            {typeof option === "string" ? option : option.label}
                          </option>
                        ))}
                      </select>
                    ) : field.type === "checkbox" ? (
                      <input type="checkbox" name={field.name} checked={Boolean(form[field.name])} onChange={handleChange} />
                    ) : (
                      <input type={field.type || "text"} name={field.name} value={form[field.name]}
                        onChange={handleChange} required={field.required || (modal.mode === "create" && field.requiredOnCreate)} placeholder={field.placeholder}
                        min={field.min} step={field.step} minLength={field.minLength} maxLength={field.maxLength} />
                    )}
                  </label>
                ))}
              </div>
            </div>
            <div className="admin-modal-footer">
              <button type="button" className="admin-btn-secondary" onClick={closeModal}>Hủy</button>
              <button type="submit" className="admin-primary-btn" disabled={submitting}>
                {submitting ? "Đang lưu..." : "Lưu"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
