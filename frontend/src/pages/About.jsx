import { Link } from "react-router-dom";
import "./info-pages.css";

export default function AboutPage() {
  return (
    <div className="info-page">
      <header className="info-page-hero about-page-hero">
        <p className="info-page-eyebrow">ROADTICKET</p>
        <h1>Tìm chuyến xe, chuẩn bị hành trình</h1>
        <p>
          RoadTicket là nền tảng hỗ trợ tra cứu chuyến xe và tạo booking trực
          tuyến để kết nối hành khách với các nhà xe.
        </p>
      </header>

      <main className="about-page-content">
        <section className="about-intro-card">
          <div className="about-mark" aria-hidden="true">RT</div>
          <div>
            <h2>Về RoadTicket</h2>
            <p>
              Hành khách có thể tìm chuyến theo điểm đi, điểm đến và ngày
              khởi hành, sau đó xem thông tin nhà xe, thời gian chạy, giá vé
              và số chỗ còn trống được cung cấp trên hệ thống.
            </p>
            <p>
              Booking được tạo trên RoadTicket; việc thanh toán và xác nhận
              cuối cùng cần thực hiện theo hướng dẫn của nhà xe.
            </p>
          </div>
        </section>

        <section className="about-feature-grid" aria-label="Tính năng">
          <article>
            <span aria-hidden="true">⌕</span>
            <h3>Tìm chuyến</h3>
            <p>Lọc chuyến theo hành trình và ngày đi.</p>
          </article>
          <article>
            <span aria-hidden="true">▤</span>
            <h3>Thông tin rõ ràng</h3>
            <p>Tham khảo lịch chạy, giá vé và tình trạng chỗ.</p>
          </article>
          <article>
            <span aria-hidden="true">✓</span>
            <h3>Quản lý booking</h3>
            <p>Xem booking gắn với tài khoản khách hàng.</p>
          </article>
        </section>

        <section className="about-policy-note">
          <div>
            <p className="info-page-eyebrow">LƯU Ý</p>
            <h2>Nhà xe là nơi xác nhận dịch vụ</h2>
            <p>
              Giá, lịch chạy, chính sách đổi/hủy và các điều kiện vận chuyển
              cần được xác nhận với nhà xe. Website hiện chưa thực hiện thanh
              toán trực tuyến thật.
            </p>
          </div>
          <Link className="info-primary-link" to="/guide">
            Xem hướng dẫn
          </Link>
        </section>
      </main>
    </div>
  );
}
