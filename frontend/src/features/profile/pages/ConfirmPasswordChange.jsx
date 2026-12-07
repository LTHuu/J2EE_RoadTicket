import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { confirmPasswordChange } from "../../auth/api";

export default function ConfirmPasswordChangePage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [confirming, setConfirming] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");

  async function handleConfirm() {
    setConfirming(true);
    setError("");
    try {
      await confirmPasswordChange(token);
      setConfirmed(true);
    } catch (confirmError) {
      setError(confirmError.message || "Không thể xác nhận đổi mật khẩu.");
    } finally {
      setConfirming(false);
    }
  }

  return (
    <section style={{ maxWidth: "560px", margin: "48px auto", padding: "24px" }}>
      <h1>Xác nhận đổi mật khẩu</h1>
      {confirmed ? (
        <p role="status">Mật khẩu của bạn đã được cập nhật.</p>
      ) : token ? (
        <>
          <p>Nhấn xác nhận để hoàn tất việc đổi mật khẩu.</p>
          {error && <p role="alert" style={{ color: "#b91c1c" }}>{error}</p>}
          <button type="button" onClick={handleConfirm} disabled={confirming}>
            {confirming ? "Đang xác nhận..." : "Xác nhận đổi mật khẩu"}
          </button>
        </>
      ) : (
        <p role="alert" style={{ color: "#b91c1c" }}>
          Liên kết xác nhận không hợp lệ.
        </p>
      )}
    </section>
  );
}
