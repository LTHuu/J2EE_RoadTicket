import { useEffect, useState } from "react";
import { getCurrentUser, updateCurrentUser } from "../../auth/api";

export default function ProfilePage() {
  const [form, setForm] = useState({ username: "", email: "", phone: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getCurrentUser()
      .then((user) => setForm({
        username: user.username || "",
        email: user.email || "",
        phone: user.phone || "",
      }))
      .catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      await updateCurrentUser(form);
      setMessage("Cập nhật thông tin cá nhân thành công.");
    } catch (saveError) {
      setError(saveError.message || "Không thể cập nhật thông tin.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <section style={{ padding: "32px" }}>Đang tải hồ sơ...</section>;

  return (
    <section style={{ maxWidth: "680px", margin: "32px auto", padding: "24px" }}>
      <h1>Thông tin cá nhân</h1>
      {error && <p role="alert" style={{ color: "#b91c1c" }}>{error}</p>}
      {message && <p role="status" style={{ color: "#15803d" }}>{message}</p>}
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "16px" }}>
        <label>Tên người dùng
          <input
            value={form.username}
            onChange={(event) => setForm({ ...form, username: event.target.value })}
            required
            style={{ width: "100%", padding: "10px", marginTop: "6px" }}
          />
        </label>
        <label>Email
          <input
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            required
            style={{ width: "100%", padding: "10px", marginTop: "6px" }}
          />
        </label>
        <label>Số điện thoại
          <input
            value={form.phone}
            onChange={(event) => setForm({ ...form, phone: event.target.value })}
            style={{ width: "100%", padding: "10px", marginTop: "6px" }}
          />
        </label>
        <button type="submit" disabled={saving} style={{ padding: "12px", background: "#1677d2", color: "#fff", border: 0 }}>
          {saving ? "Đang lưu..." : "Lưu thay đổi"}
        </button>
      </form>
    </section>
  );
}
