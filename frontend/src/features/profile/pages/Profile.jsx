import { useEffect, useState } from "react";
import {
  getCurrentUser,
  requestPasswordChange,
  updateCurrentUser,
} from "../../auth/api";

const PROFILE_FIELDS = [
  { key: "username", label: "Tên người dùng", type: "text" },
  { key: "email", label: "Email", type: "email" },
  { key: "phone", label: "Số điện thoại", type: "tel" },
];

export default function ProfilePage() {
  const [form, setForm] = useState({ username: "", email: "", phone: "" });
  const [loading, setLoading] = useState(true);
  const [editingField, setEditingField] = useState(null);
  const [draft, setDraft] = useState("");
  const [savingField, setSavingField] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordChangeOpen, setPasswordChangeOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getCurrentUser()
      .then((user) =>
        setForm({
          username: user.username || "",
          email: user.email || "",
          phone: user.phone || "",
        }),
      )
      .catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false));
  }, []);

  function startEditing(field) {
    setEditingField(field.key);
    setDraft(form[field.key]);
    setMessage("");
    setError("");
  }

  async function handleProfileSave(event, field) {
    event.preventDefault();
    setSavingField(true);
    setMessage("");
    setError("");
    try {
      const updatedUser = await updateCurrentUser({
        ...form,
        [field.key]: draft.trim(),
      });
      setForm({
        username: updatedUser.username || "",
        email: updatedUser.email || "",
        phone: updatedUser.phone || "",
      });
      setEditingField(null);
      setMessage("Đã cập nhật thông tin tài khoản.");
    } catch (saveError) {
      setError(saveError.message || "Không thể cập nhật thông tin.");
    } finally {
      setSavingField(false);
    }
  }

  async function handlePasswordChange(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setChangingPassword(true);
    try {
      await requestPasswordChange(passwordForm.newPassword);
      setPasswordChangeOpen(false);
      setPasswordForm({ newPassword: "", confirmPassword: "" });
      setMessage(`Đã gửi liên kết xác nhận đến ${form.email}.`);
    } catch (requestError) {
      setError(requestError.message || "Không thể gửi email xác nhận.");
    } finally {
      setChangingPassword(false);
    }
  }

  if (loading) {
    return <section style={{ padding: "32px" }}>Đang tải hồ sơ...</section>;
  }

  return (
    <section style={{ maxWidth: "680px", margin: "32px auto", padding: "24px" }}>
      <h1>Thông tin tài khoản</h1>
      {error && <p role="alert" style={{ color: "#b91c1c" }}>{error}</p>}
      {message && <p role="status" style={{ color: "#15803d" }}>{message}</p>}

      <div style={{ display: "grid", gap: "16px" }}>
        {PROFILE_FIELDS.map((field) => (
          <div
            key={field.key}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "16px",
              padding: "16px",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
            }}
          >
            {editingField === field.key ? (
              <form
                onSubmit={(event) => handleProfileSave(event, field)}
                style={{ display: "grid", flex: 1, gap: "10px" }}
              >
                <label htmlFor={`profile-${field.key}`}>{field.label}</label>
                <input
                  id={`profile-${field.key}`}
                  type={field.type}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  required={field.key !== "phone"}
                  autoComplete={field.key === "email" ? "email" : "off"}
                  style={{ padding: "10px" }}
                />
                <div style={{ display: "flex", gap: "8px" }}>
                  <button type="submit" disabled={savingField}>
                    {savingField ? "Đang lưu..." : "Lưu"}
                  </button>
                  <button
                    type="button"
                    disabled={savingField}
                    onClick={() => setEditingField(null)}
                  >
                    Hủy
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div>
                  <strong>{field.label}</strong>
                  <div>{form[field.key] || "Chưa cập nhật"}</div>
                </div>
                <button type="button" onClick={() => startEditing(field)}>
                  Thay đổi
                </button>
              </>
            )}
          </div>
        ))}

        <div
          style={{
            padding: "16px",
            border: "1px solid #d1d5db",
            borderRadius: "8px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "16px",
            }}
          >
            <div>
              <strong>Mật khẩu</strong>
              <div>••••••••</div>
            </div>
            {!passwordChangeOpen && (
              <button
                type="button"
                onClick={() => {
                  setPasswordChangeOpen(true);
                  setMessage("");
                  setError("");
                }}
              >
                Thay đổi
              </button>
            )}
          </div>

          {passwordChangeOpen && (
            <form
              onSubmit={handlePasswordChange}
              style={{ display: "grid", gap: "12px", marginTop: "16px" }}
            >
              <label>
                Mật khẩu mới
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  required
                  value={passwordForm.newPassword}
                  onChange={(event) =>
                    setPasswordForm({
                      ...passwordForm,
                      newPassword: event.target.value,
                    })
                  }
                  style={{ display: "block", width: "100%", padding: "10px" }}
                />
              </label>
              <label>
                Nhập lại mật khẩu mới
                <input
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  required
                  value={passwordForm.confirmPassword}
                  onChange={(event) =>
                    setPasswordForm({
                      ...passwordForm,
                      confirmPassword: event.target.value,
                    })
                  }
                  style={{ display: "block", width: "100%", padding: "10px" }}
                />
              </label>
              <div style={{ display: "flex", gap: "8px" }}>
                <button type="submit" disabled={changingPassword}>
                  {changingPassword ? "Đang gửi..." : "Gửi email xác nhận"}
                </button>
                <button
                  type="button"
                  disabled={changingPassword}
                  onClick={() => setPasswordChangeOpen(false)}
                >
                  Hủy
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
