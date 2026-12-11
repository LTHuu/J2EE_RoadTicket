import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { cancelMyBooking, createVnpayPayment, getMyBookings } from "../../booking/api";
import "./my-tickets.css";

const BOOKING_STATUS = {
  PENDING: { label: "Đang giữ chỗ", className: "pending" },
  CONFIRMED: { label: "Đã xác nhận", className: "confirmed" },
  CANCELLED: { label: "Đã hủy", className: "cancelled" },
  EXPIRED: { label: "Đã hết hạn", className: "expired" },
};

const TICKET_STATUS = {
  RESERVED: "Đang giữ chỗ",
  CONFIRMED: "Đã xác nhận",
  USED: "Đã sử dụng",
  CANCELLED: "Đã hủy",
};

const FILTERS = [
  { id: "ALL", label: "Tất cả" },
  { id: "PENDING", label: "Đang giữ chỗ" },
  { id: "CONFIRMED", label: "Đã xác nhận" },
  { id: "HISTORY", label: "Đã hủy / hết hạn" },
];

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
});

const dateTimeFormatter = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
});

function formatPrice(value) {
  return currencyFormatter.format(Number(value) || 0);
}

function formatDateTime(value) {
  if (!value) return "Chưa có thông tin";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Chưa có thông tin"
    : dateTimeFormatter.format(date);
}

function getBookingStatus(status) {
  return BOOKING_STATUS[status] || {
    label: status || "Không xác định",
    className: "unknown",
  };
}

function matchesFilter(booking, filter) {
  if (filter === "ALL") return true;
  if (filter === "HISTORY") {
    return ["CANCELLED", "EXPIRED"].includes(booking.status);
  }
  return booking.status === filter;
}

function matchesSearch(booking, keyword) {
  if (!keyword) return true;
  const searchableValues = [
    booking.bookingCode,
    ...(booking.tickets || []).flatMap((ticket) => [
      ticket.ticketCode,
      ticket.departureLocation,
      ticket.arrivalLocation,
      ticket.passengerName,
      ticket.seatNumber,
    ]),
  ];
  return searchableValues.some((value) =>
    String(value || "").toLocaleLowerCase("vi").includes(keyword),
  );
}

export default function MyTicketsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [actioningBookingId, setActioningBookingId] = useState(null);

  async function loadBookings(showLoader = true) {
    if (showLoader) setLoading(true);
    setError("");
    try {
      const result = await getMyBookings();
      setBookings(Array.isArray(result) ? result : []);
    } catch (loadError) {
      setError(loadError.message || "Không thể tải danh sách booking.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  useEffect(() => {
    const refreshBookings = () => loadBookings(false);
    window.addEventListener("focus", refreshBookings);
    window.addEventListener("pageshow", refreshBookings);
    return () => {
      window.removeEventListener("focus", refreshBookings);
      window.removeEventListener("pageshow", refreshBookings);
    };
  }, []);

  const filteredBookings = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLocaleLowerCase("vi");
    return bookings.filter(
      (booking) =>
        matchesFilter(booking, activeFilter) &&
        matchesSearch(booking, normalizedKeyword),
    );
  }, [bookings, activeFilter, keyword]);

  const filterCounts = useMemo(
    () => ({
      ALL: bookings.length,
      PENDING: bookings.filter((booking) => booking.status === "PENDING").length,
      CONFIRMED: bookings.filter((booking) => booking.status === "CONFIRMED").length,
      HISTORY: bookings.filter((booking) =>
        ["CANCELLED", "EXPIRED"].includes(booking.status),
      ).length,
    }),
    [bookings],
  );

  async function handleCancelBooking(booking) {
    const confirmed = window.confirm(
      `Bạn có chắc muốn hủy booking ${booking.bookingCode}?`,
    );
    if (!confirmed) return;

    setActionError("");
    setActioningBookingId(booking.id);
    try {
      await cancelMyBooking(booking.id);
      await loadBookings(false);
    } catch (cancelError) {
      setActionError(cancelError.message || "Không thể hủy booking.");
    } finally {
      setActioningBookingId(null);
    }
  }

  async function handlePayBooking(booking) {
    setActionError("");
    setActioningBookingId(booking.id);
    try {
      const result = await createVnpayPayment(booking.id, booking.bookingCode);
      // Có thể thử lại giao dịch còn hạn ngay từ danh sách vé nếu lần trước bị hủy/thất bại.
      window.location.assign(result.paymentUrl);
    } catch (paymentError) {
      setActionError(paymentError.message || "Không thể bắt đầu thanh toán VNPAY.");
      setActioningBookingId(null);
    }
  }

  return (
    <main className="my-tickets-page">
      <header className="my-tickets-heading">
        <div>
          <p className="my-tickets-eyebrow">TÀI KHOẢN KHÁCH HÀNG</p>
          <h1>Vé của tôi</h1>
          <p>Theo dõi hành trình, mã vé và trạng thái booking của bạn.</p>
        </div>
        <Link className="my-tickets-primary-link" to="/">
          Tìm chuyến xe
        </Link>
      </header>

      <section className="my-tickets-content" aria-label="Danh sách booking">
        <div className="my-tickets-toolbar">
          <label className="my-tickets-search">
            <span className="my-tickets-sr-only">Tìm booking hoặc vé</span>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
              <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              placeholder="Tìm mã booking, mã vé, hành trình..."
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
            />
          </label>
          <button
            type="button"
            className="my-tickets-refresh"
            onClick={() => loadBookings()}
            disabled={loading}
          >
            <span aria-hidden="true">↻</span>
            Làm mới
          </button>
        </div>

        <div className="my-tickets-filters" role="group" aria-label="Lọc booking">
          {FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-pressed={activeFilter === filter.id}
              className={activeFilter === filter.id ? "is-active" : ""}
              onClick={() => setActiveFilter(filter.id)}
            >
              {filter.label}
              <span>{filterCounts[filter.id]}</span>
            </button>
          ))}
        </div>

        {actionError && (
          <p className="my-tickets-error" role="alert">{actionError}</p>
        )}

        {loading ? (
          <div className="my-tickets-state" role="status">
            <span className="my-tickets-spinner" />
            Đang tải danh sách vé...
          </div>
        ) : error ? (
          <div className="my-tickets-state my-tickets-state-error">
            <span aria-hidden="true">!</span>
            <h2>Chưa tải được booking</h2>
            <p>{error}</p>
            <button type="button" onClick={() => loadBookings()}>
              Thử lại
            </button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="my-tickets-state my-tickets-empty">
            <span className="my-tickets-empty-icon" aria-hidden="true">🎫</span>
            <h2>Bạn chưa có booking nào</h2>
            <p>
              Các booking tạo khi bạn đăng nhập sẽ xuất hiện tại đây để bạn
              tiện theo dõi.
            </p>
            <Link className="my-tickets-primary-link" to="/">
              Khám phá chuyến xe
            </Link>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="my-tickets-state my-tickets-no-results">
            <h2>Không tìm thấy booking phù hợp</h2>
            <p>Thử từ khóa khác hoặc chọn một bộ lọc khác.</p>
            <button
              type="button"
              onClick={() => {
                setKeyword("");
                setActiveFilter("ALL");
              }}
            >
              Xóa bộ lọc
            </button>
          </div>
        ) : (
          <div className="my-booking-list" aria-live="polite">
            <p className="my-tickets-result-count">
              Hiển thị {filteredBookings.length} / {bookings.length} booking
            </p>
            {filteredBookings.map((booking) => {
              const status = getBookingStatus(booking.status);
              const tickets = booking.tickets || [];
              const mainTicket = tickets[0];
              const isActioning = actioningBookingId === booking.id;
              const ticketsConfirmed = tickets.length > 0 && tickets.every(
                (ticket) => ["CONFIRMED", "USED"].includes(ticket.status),
              );

              return (
                <article className="my-booking-card" key={booking.id}>
                  <header className="my-booking-card-header">
                    <div>
                      <span className="my-booking-label">MÃ BOOKING</span>
                      <strong className="my-booking-code">
                        {booking.bookingCode || `#${booking.id}`}
                      </strong>
                    </div>
                    <span className={`my-booking-status ${status.className}`}>
                      {status.label}
                    </span>
                  </header>

                  {mainTicket ? (
                    <div className="my-booking-route">
                      <div className="my-booking-endpoint">
                        <span>ĐIỂM ĐI</span>
                        <strong>{mainTicket.departureLocation || "Chưa có thông tin"}</strong>
                        <small>{formatDateTime(mainTicket.departureTime)}</small>
                      </div>
                      <div className="my-booking-route-connector" aria-hidden="true">
                        <i />
                        <span>→</span>
                        <i />
                      </div>
                      <div className="my-booking-endpoint destination">
                        <span>ĐIỂM ĐẾN</span>
                        <strong>{mainTicket.arrivalLocation || "Chưa có thông tin"}</strong>
                        <small>{formatDateTime(mainTicket.arrivalTime)}</small>
                      </div>
                    </div>
                  ) : (
                    <p className="my-booking-missing-route">
                      Booking chưa có thông tin vé.
                    </p>
                  )}

                  <div className="my-booking-ticket-list">
                    {tickets.map((ticket) => (
                      <div className="my-booking-ticket" key={ticket.id || ticket.ticketCode}>
                        <div>
                          <span className="my-booking-label">MÃ VÉ</span>
                          <strong>{ticket.ticketCode || "Chưa có mã vé"}</strong>
                        </div>
                        <div>
                          <span className="my-booking-label">HÀNH KHÁCH</span>
                          <strong>{ticket.passengerName || "Chưa có thông tin"}</strong>
                        </div>
                        <div>
                          <span className="my-booking-label">GHẾ</span>
                          <strong>{ticket.seatNumber || "—"}</strong>
                        </div>
                        <div className="my-booking-ticket-price">
                          <span className="my-booking-label">
                            {TICKET_STATUS[ticket.status] || ticket.status || "Trạng thái vé"}
                          </span>
                          <strong>{formatPrice(ticket.price)}</strong>
                        </div>
                      </div>
                    ))}
                  </div>

                  <footer className="my-booking-card-footer">
                    <div className="my-booking-summary">
                      <span>
                        Tạo lúc {formatDateTime(booking.createdAt)}
                        {booking.status === "PENDING" && booking.expiresAt
                          ? ` · Giữ chỗ đến ${formatDateTime(booking.expiresAt)}`
                          : ""}
                      </span>
                      <strong>
                        {tickets.length} vé · {formatPrice(booking.totalAmount)}
                      </strong>
                    </div>
                    {booking.paymentStatus === "SUCCESS" || ticketsConfirmed ? (
                      <p className="my-booking-confirmed-note">
                        Vé đã được xác nhận. Lưu mã vé để đối chiếu khi lên xe.
                      </p>
                    ) : booking.status === "PENDING" ? (
                      <div className="my-booking-pending-actions">
                        <p>
                          Booking đang chờ thanh toán. Bạn có thể hoàn tất qua VNPAY
                          trong thời gian giữ chỗ hoặc liên hệ nhà xe để được hỗ trợ.
                        </p>
                        <button
                          type="button"
                          onClick={() => handlePayBooking(booking)}
                          disabled={isActioning}
                        >
                          {isActioning ? "Đang chuyển đến VNPAY..." : "Thanh toán VNPAY"}
                        </button>
                        <button
                          type="button"
                          className="my-booking-cancel"
                          onClick={() => handleCancelBooking(booking)}
                          disabled={isActioning}
                        >
                          {isActioning ? "Đang hủy..." : "Hủy booking"}
                        </button>
                      </div>
                    ) : booking.status === "CONFIRMED" ? (
                      <p className="my-booking-confirmed-note">
                        Lưu mã vé để đối chiếu khi liên hệ nhà xe.
                      </p>
                    ) : null}
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
