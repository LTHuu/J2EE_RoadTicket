import { Link } from "react-router-dom";
import "./info-pages.css";

const guideSections = [
  { id: "booking", label: "Đặt vé" },
  { id: "payment", label: "Giữ chỗ và thanh toán" },
  { id: "manage", label: "Quản lý booking" },
  { id: "policy", label: "Đổi, hủy và hoàn tiền" },
];

export default function GuidePage() {
  return (
    <div className="info-page">
      <header className="info-page-hero">
        <p className="info-page-eyebrow">HỖ TRỢ KHÁCH HÀNG</p>
        <h1>Hướng dẫn sử dụng RoadTicket</h1>
        <p>
          Các bước tìm chuyến, giữ chỗ và quản lý booking trên website.
        </p>
      </header>

      <div className="info-page-layout">
        <nav className="info-page-toc" aria-label="Mục lục hướng dẫn">
          {guideSections.map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              {section.label}
            </a>
          ))}
        </nav>

        <main className="info-page-content">
          <section className="info-card" id="booking">
            <span className="info-card-step">01</span>
            <div>
              <h2>Đặt vé xe</h2>
              <ol>
                <li>Chọn điểm đi, điểm đến và ngày khởi hành.</li>
                <li>So sánh giờ chạy, nhà xe, giá vé và số chỗ còn trống.</li>
                <li>Chọn chuyến phù hợp; hệ thống sẽ tự động gán ghế trống.</li>
                <li>
                  Chọn điểm đón, nhập họ tên và số điện thoại người đi, rồi
                  kiểm tra lại thông tin trước khi xác nhận.
                </li>
              </ol>
              <p>
                Giá hiển thị là giá vé của chuyến tại thời điểm tra cứu. Tình
                trạng chỗ có thể thay đổi trước khi booking được tạo.
              </p>
              <Link className="info-primary-link" to="/">
                Tìm chuyến xe
              </Link>
            </div>
          </section>

          <section className="info-card" id="payment">
            <span className="info-card-step">02</span>
            <div>
              <h2>Giữ chỗ và thanh toán</h2>
              <p>
                Sau khi tạo booking, chỗ được giữ trong 15 phút. Bạn có thể chọn
                thanh toán bằng VNPAY nếu cổng thanh toán được bật cho môi trường này.
                Hãy kiểm tra trạng thái booking sau khi thanh toán.
              </p>
              <p>
                Nếu nhà xe cung cấp hotline, thông tin này được hiển thị
                trong chi tiết chuyến hoặc trang chi tiết nhà xe. Hãy chuẩn bị
                mã booking và kiểm tra thời hạn giữ chỗ khi liên hệ.
              </p>
            </div>
          </section>

          <section className="info-card" id="manage">
            <span className="info-card-step">03</span>
            <div>
              <h2>Quản lý booking</h2>
              <p>
                Đăng nhập tài khoản khách hàng và mở mục <strong>Vé của tôi</strong>{" "}
                để xem các booking gắn với tài khoản.
              </p>
              <p>
                Booking đang chờ có thể được hủy trên website. Booking đã xác
                nhận không thể tự hủy tại đây; hãy liên hệ trực tiếp nhà xe để
                được hỗ trợ.
              </p>
              <Link className="info-secondary-link" to="/my-tickets">
                Mở vé của tôi
              </Link>
            </div>
          </section>

          <section className="info-card info-card-notice" id="policy">
            <span className="info-card-step">04</span>
            <div>
              <h2>Đổi, hủy và hoàn tiền</h2>
              <p>
                Hiện website chưa quy định một chính sách đổi vé hoặc hoàn
                tiền chung cho tất cả nhà xe. Điều kiện áp dụng có thể phụ
                thuộc vào nhà xe và booking cụ thể.
              </p>
              <p>
                Trước khi thanh toán, vui lòng xác nhận trực tiếp với nhà xe
                về khả năng đổi/hủy, phí phát sinh và điều kiện hoàn tiền.
                RoadTicket không xác nhận khoản hoàn hoặc thời hạn hoàn tiền
                thay cho nhà xe.
              </p>
            </div>
          </section>

          <p className="info-page-footnote">
            Thông tin này mô tả chức năng hiện có của website. Nếu thông tin
            trên chuyến xe khác với xác nhận từ nhà xe, hãy liên hệ nhà xe
            trước khi thanh toán.
          </p>
        </main>
      </div>
    </div>
  );
}
