import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  checkoutBooking,
  createVnpayPayment,
  getAvailableSeats,
  getPublicTrips,
  getPublicTripStopPoints,
} from "@/features/booking/api.js";
import { getAuthSession } from "@/features/auth/api.js";
import { resolveCompanyImageUrl } from "@/features/company/api.js";
import "./home.css";

function formatPrice(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value ?? 0);
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat("vi-VN", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function getLocalDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function TripImage({ trip }) {
  const [failed, setFailed] = useState(false);
  const imageUrl = resolveCompanyImageUrl(
    trip.companyCoverUrl || trip.companyLogoUrl,
  );

  if (!imageUrl || failed) {
    return (
      <div className="trip-image trip-image-fallback" aria-hidden="true">
        <span>🚌</span>
        <small>ROAD TICKET</small>
      </div>
    );
  }

  return (
    <img
      className="trip-image"
      src={imageUrl}
      alt={`Hình ảnh ${trip.companyName}`}
      onError={() => setFailed(true)}
    />
  );
}

export default function HomePage() {
  const session = getAuthSession();
  const [searchParams] = useSearchParams();
  const routeSearch = searchParams.toString();
  const canBook = session?.role === "CUSTOMER";
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [origin, setOrigin] = useState(() => searchParams.get("from") || "");
  const [destination, setDestination] = useState(() => searchParams.get("to") || "");
  const [travelDate, setTravelDate] = useState(() => searchParams.get("date") || "");
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [seats, setSeats] = useState([]);
  const [pickupStopPoints, setPickupStopPoints] = useState([]);
  const [pickupStopPointId, setPickupStopPointId] = useState("");
  const [seatCount, setSeatCount] = useState(1);
  const [loadingSeats, setLoadingSeats] = useState(false);
  const [seatError, setSeatError] = useState("");
  const [passenger, setPassenger] = useState({
    fullName: session?.role === "CUSTOMER" ? session.username || "" : "",
    phone: "",
    email: session?.role === "CUSTOMER" ? session.email || "" : "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const [startingPayment, setStartingPayment] = useState(false);
  const checkoutRef = useRef(null);

  // Chặn cập nhật state nếu component đã unmount trong lúc request danh sách
  // chuyến đang chạy.
  useEffect(() => {
    let active = true;
    getPublicTrips()
      .then((data) => {
        if (active) setTrips(Array.isArray(data) ? data : []);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Không thể tải chuyến xe.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(routeSearch);
    setOrigin(params.get("from") || "");
    setDestination(params.get("to") || "");
    setTravelDate(params.get("date") || "");
  }, [routeSearch]);

  useEffect(() => {
    if (selectedTrip) {
      checkoutRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [selectedTrip]);

  // Lọc phía trình duyệt theo điểm đi/đến và ngày; useMemo tránh lọc lại nếu
  // dữ liệu chuyến và các tiêu chí không đổi.
  const filteredTrips = useMemo(() => {
    const normalizedOrigin = origin.trim().toLocaleLowerCase("vi");
    const normalizedDestination = destination.trim().toLocaleLowerCase("vi");

    return trips.filter((trip) => {
      const departure = trip.departureLocation.toLocaleLowerCase("vi");
      const arrival = trip.arrivalLocation.toLocaleLowerCase("vi");
      return (
        (!normalizedOrigin || departure.includes(normalizedOrigin)) &&
        (!normalizedDestination || arrival.includes(normalizedDestination)) &&
        (!travelDate || trip.departureTime.slice(0, 10) === travelDate)
      );
    });
  }, [destination, origin, travelDate, trips]);

  // Chọn chuyến sẽ xóa lựa chọn cũ rồi tải song song ghế trống và điểm đón.
  async function chooseTrip(trip) {
    setSelectedTrip(trip);
    setSeatCount(1);
    setSeats([]);
    setPickupStopPoints([]);
    setPickupStopPointId("");
    setSeatError("");
    setCheckoutError("");
    setConfirmation(null);
    setLoadingSeats(true);
    try {
      const [availableSeats, stopPoints] = await Promise.all([
        getAvailableSeats(trip.id),
        getPublicTripStopPoints(trip.id),
      ]);
      setSeats(Array.isArray(availableSeats) ? availableSeats : []);
      const availableStopPoints = Array.isArray(stopPoints) ? stopPoints : [];
      setPickupStopPoints(availableStopPoints);
      setPickupStopPointId(
        availableStopPoints.length > 0 ? String(availableStopPoints[0].id) : "",
      );
    } catch (loadError) {
      setSeatError(loadError.message || "Không thể tải danh sách ghế.");
    } finally {
      setLoadingSeats(false);
    }
  }

  function updatePassenger(event) {
    const { name, value } = event.target;
    setPassenger((current) => ({ ...current, [name]: value }));
  }

  // Gửi yêu cầu giữ chỗ. Nếu ghế vừa bị khách khác đặt, tải lại sơ đồ ghế để
  // người dùng chọn số lượng phù hợp với tình trạng mới.
  async function submitBooking(event) {
    event.preventDefault();
    if (
      !selectedTrip ||
      !seatCount ||
      seats.length < seatCount ||
      !pickupStopPointId
    ) {
      setCheckoutError("Vui lòng chọn điểm đón xe.");
      return;
    }

    setSubmitting(true);
    setCheckoutError("");
    try {
      const result = await checkoutBooking({
        tripId: selectedTrip.id,
        seatCount: Number(seatCount),
        pickupStopPointId: Number(pickupStopPointId),
        ...passenger,
      });
      setConfirmation({
        ...result,
        trip: selectedTrip,
      });
      const bookedTripId = selectedTrip.id;
      const bookedSeatCount = result.tickets?.length ?? Number(seatCount);
      setTrips((currentTrips) =>
        currentTrips.map((trip) =>
          trip.id === bookedTripId
            ? {
                ...trip,
                availableSeats: Math.max(
                  0,
                  trip.availableSeats - bookedSeatCount,
                ),
              }
            : trip,
        ),
      );
      setSelectedTrip(null);
      setSeatCount(1);
      setSeats([]);
    } catch (bookingError) {
      setCheckoutError(
        bookingError.message || "Không thể giữ chỗ. Vui lòng thử lại.",
      );
      if (
        bookingError.message?.toLowerCase().includes("seat") ||
        bookingError.message?.toLowerCase().includes("ghế")
      ) {
        try {
          const currentSeats = await getAvailableSeats(selectedTrip.id);
          const availableSeats = Array.isArray(currentSeats)
            ? currentSeats
            : [];
          setSeats(availableSeats);
          setSeatCount((currentCount) =>
            Math.min(currentCount, Math.max(availableSeats.length, 1)),
          );
        } catch (refreshError) {
          setSeatError(
            refreshError.message || "Không thể làm mới danh sách ghế.",
          );
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function payWithVnpay() {
    if (!confirmation?.bookingId || !confirmation?.bookingCode) return;
    setStartingPayment(true);
    setCheckoutError("");
    try {
      const result = await createVnpayPayment(
        confirmation.bookingId,
        confirmation.bookingCode,
      );
      // Chỉ nhận URL thanh toán từ backend sau khi backend đã ký bằng secret key.
      window.location.assign(result.paymentUrl);
    } catch (paymentError) {
      setCheckoutError(paymentError.message || "Không thể khởi tạo thanh toán VNPAY.");
      setStartingPayment(false);
    }
  }

  return (
    <div className="booking-page">
      <section className="booking-hero">
        <div className="booking-hero-content">
          <p className="booking-eyebrow">ROADTICKET · ĐI ĐÂU CŨNG TIỆN</p>
          <h1>Tìm chuyến xe phù hợp cho hành trình của bạn</h1>
          <p className="booking-hero-copy">
            So sánh giờ khởi hành, nhà xe và chỗ trống — chọn ghế và giữ vé
            chỉ trong vài bước.
          </p>
          <div className="booking-hero-points">
            <span>✓ Lịch chạy đang mở</span>
            <span>✓ Tự động gán ghế trống</span>
            <span>✓ Giữ chỗ 15 phút</span>
          </div>
        </div>
        <div className="booking-hero-art" aria-hidden="true">
          <span>🚌</span>
          <i />
          <i />
          <i />
        </div>
      </section>

      <main className="booking-content">
        <section className="trip-search-panel" aria-label="Tìm chuyến xe">
          <div className="booking-section-heading">
            <div>
              <p className="booking-eyebrow">TÌM CHUYẾN</p>
              <h2>Bạn muốn đi đâu?</h2>
            </div>
            <span className="available-trip-count">
              {filteredTrips.length} chuyến phù hợp
            </span>
          </div>
          <form className="trip-search-form" onSubmit={(event) => event.preventDefault()}>
            <label>
              <span>Điểm đi</span>
              <input
                list="departure-locations"
                value={origin}
                onChange={(event) => setOrigin(event.target.value)}
                placeholder="Ví dụ: TP. Hồ Chí Minh"
              />
              <datalist id="departure-locations">
                {[...new Set(trips.map((trip) => trip.departureLocation))].map(
                  (location) => <option key={location} value={location} />,
                )}
              </datalist>
            </label>
            <label>
              <span>Điểm đến</span>
              <input
                list="arrival-locations"
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                placeholder="Ví dụ: Đà Lạt"
              />
              <datalist id="arrival-locations">
                {[...new Set(trips.map((trip) => trip.arrivalLocation))].map(
                  (location) => <option key={location} value={location} />,
                )}
              </datalist>
            </label>
            <label>
              <span>Ngày khởi hành</span>
              <input
                type="date"
                min={getLocalDate()}
                value={travelDate}
                onChange={(event) => setTravelDate(event.target.value)}
              />
            </label>
            <button type="button" onClick={() => {
              setOrigin("");
              setDestination("");
              setTravelDate("");
            }}>
              Xóa lọc
            </button>
          </form>
        </section>

        {error && <div className="booking-alert" role="alert">{error}</div>}
        {confirmation && (
          <section className="booking-confirmation" role="status">
            <div className="confirmation-icon">✓</div>
            <div>
              <p className="booking-eyebrow">ĐÃ GIỮ CHỖ THÀNH CÔNG</p>
              <h2>Mã đặt vé: {confirmation.bookingCode}</h2>
              <p>
                {confirmation.tickets
                  ?.map((ticket) => `Ghế ${ticket.seatNumber} · Vé ${ticket.ticketCode}`)
                  .join(" | ")}{" "}
                · {formatPrice(confirmation.totalAmount)}
              </p>
              <p className="confirmation-expiry">
                Chỗ được giữ đến {formatDateTime(confirmation.expiresAt)}.
                Hoàn tất thanh toán trong thời gian giữ chỗ.
              </p>
              {checkoutError && <div className="booking-alert" role="alert">{checkoutError}</div>}
              <button type="button" onClick={payWithVnpay} disabled={startingPayment}>
                {startingPayment ? "Đang chuyển đến VNPAY..." : "Thanh toán bằng VNPAY"}
              </button>
            </div>
          </section>
        )}

        <section className="trip-results" aria-live="polite">
          <div className="trip-results-heading">
            <div>
              <p className="booking-eyebrow">CHUYẾN XE ĐANG MỞ</p>
              <h2>Chọn chuyến đi</h2>
            </div>
            {!loading && (
              <span>{filteredTrips.length} kết quả</span>
            )}
          </div>

          {loading ? (
            <div className="booking-empty-state"><span className="booking-spinner" />Đang tìm chuyến xe...</div>
          ) : filteredTrips.length === 0 ? (
            <div className="booking-empty-state">
              <span>🗺️</span>
              <h3>Chưa có chuyến phù hợp</h3>
              <p>
                Thử đổi bộ lọc. Chỉ chuyến tương lai có xe và tuyến đang hoạt động
                mới xuất hiện ở đây.
              </p>
            </div>
          ) : (
            <div className="trip-list">
              {filteredTrips.map((trip) => (
                <article className="trip-card" key={trip.id}>
                  <TripImage trip={trip} />
                  <div className="trip-card-main">
                    <div className="trip-company">
                      <strong>{trip.companyName || "Nhà xe"}</strong>
                      <span>{trip.vehicleName || trip.vehicleType || "Xe khách"}</span>
                    </div>
                    <div className="trip-route">
                      <div className="trip-route-point trip-route-departure">
                        <span className="trip-route-label">ĐIỂM ĐI</span>
                        <span className="trip-route-location">
                          {trip.departureLocation}
                        </span>
                        <strong className="trip-route-time">
                          {formatDateTime(trip.departureTime)}
                        </strong>
                      </div>
                      <div className="trip-route-line" aria-hidden="true">
                        <i />
                        <span>→</span>
                        <i />
                      </div>
                      <div className="trip-route-point trip-route-arrival">
                        <span className="trip-route-label">ĐIỂM ĐẾN</span>
                        <span className="trip-route-location">
                          {trip.arrivalLocation}
                        </span>
                        <strong className="trip-route-time">
                          {formatDateTime(trip.arrivalTime)}
                        </strong>
                      </div>
                    </div>
                    <div className="trip-card-meta">
                      <span>{trip.availableSeats}/{trip.totalSeats} ghế trống</span>
                      {trip.companyHotline && <span>☎ {trip.companyHotline}</span>}
                    </div>
                  </div>
                  <div className="trip-card-action">
                    <strong>{formatPrice(trip.ticketPrice)}</strong>
                    {trip.availableSeats === 0 ? (
                      <span className="booking-login-hint">
                        {trip.totalSeats === 0 ? "Chưa khai báo ghế" : "Hết ghế"}
                      </span>
                    ) : canBook ? (
                      <button type="button" onClick={() => chooseTrip(trip)}>
                        Đặt ghế
                      </button>
                    ) : !session ? (
                      <Link className="trip-login-button" to="/login">
                        {"\u0110\u0103ng nh\u1eadp \u0111\u1ec3 \u0111\u1eb7t v\u00e9"}
                      </Link>
                    ) : (
                      <span className="booking-login-hint">Dành cho khách hàng</span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {selectedTrip && (
          <section
            ref={checkoutRef}
            className="checkout-panel"
            aria-label="Thông tin đặt vé"
          >
            <div className="booking-section-heading">
              <div>
                <p className="booking-eyebrow">HOÀN TẤT ĐẶT VÉ</p>
                <h2>{selectedTrip.departureLocation} → {selectedTrip.arrivalLocation}</h2>
                <p>{formatDateTime(selectedTrip.departureTime)} · {selectedTrip.companyName}</p>
              </div>
              <button
                className="checkout-close"
                type="button"
                aria-label="Đóng"
                onClick={() => setSelectedTrip(null)}
              >
                ×
              </button>
            </div>

            {seatError && <div className="booking-alert" role="alert">{seatError}</div>}
            <div className="checkout-layout">
              <div className="seat-picker">
                <h3>1. Chọn số lượng ghế</h3>
                {loadingSeats ? (
                  <p className="checkout-muted">Đang tải ghế trống...</p>
                ) : seats.length === 0 ? (
                  <p className="checkout-muted">Chuyến xe hiện không còn ghế trống.</p>
                ) : (
                  <>
                    <label className="seat-quantity-control">
                      <span>Số ghế cần đặt</span>
                      <select
                        value={seatCount}
                        onChange={(event) =>
                          setSeatCount(Number(event.target.value))
                        }
                      >
                        {seats.map((seat, index) => (
                          <option key={seat.id} value={index + 1}>
                            {index + 1} ghế
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="seat-auto-assignment">
                      <strong>{seats.length} ghế hiện còn trống</strong>
                      <p>
                        Hệ thống sẽ tự gán:{" "}
                        {seats.slice(0, seatCount).map((seat) => seat.label).join(", ")}
                      </p>
                      <small>Ghế chính thức sẽ được xác nhận sau khi đặt thành công.</small>
                    </div>
                    <label className="seat-quantity-control">
                      <span>Điểm đón xe</span>
                      <select
                        value={pickupStopPointId}
                        onChange={(event) => setPickupStopPointId(event.target.value)}
                        required
                      >
                        {pickupStopPoints.length === 0 ? (
                          <option value="">Chuyến chưa có điểm dừng</option>
                        ) : (
                          pickupStopPoints.map((stopPoint) => (
                            <option key={stopPoint.id} value={stopPoint.id}>
                              {stopPoint.sequenceNumber}. {stopPoint.name} - {stopPoint.address}
                            </option>
                          ))
                        )}
                      </select>
                    </label>
                  </>
                )}
              </div>

              <form className="passenger-form" onSubmit={submitBooking}>
                <h3>2. Thông tin hành khách</h3>
                <label>
                  Họ và tên
                  <input
                    name="fullName"
                    autoComplete="name"
                    required
                    maxLength={120}
                    value={passenger.fullName}
                    onChange={updatePassenger}
                  />
                </label>
                <label>
                  Số điện thoại
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    maxLength={20}
                    value={passenger.phone}
                    onChange={updatePassenger}
                  />
                </label>
                <label>
                  Email <span className="optional-label">(không bắt buộc)</span>
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={255}
                    value={passenger.email}
                    onChange={updatePassenger}
                  />
                </label>
                {checkoutError && <div className="booking-alert" role="alert">{checkoutError}</div>}
                <div className="checkout-total">
                  <span>Tổng thanh toán</span>
                  <strong>
                    {formatPrice(selectedTrip.ticketPrice * Number(seatCount))}
                  </strong>
                </div>
                <button
                  className="checkout-submit"
                  type="submit"
                  disabled={
                    !seatCount ||
                    seats.length < seatCount ||
                    !pickupStopPointId ||
                    loadingSeats ||
                    submitting
                  }
                >
                  {submitting
                    ? "Đang giữ chỗ..."
                    : `Giữ ${seatCount} ghế trong 15 phút`}
                </button>
                <p className="checkout-note">
                  Chỗ được giữ trong 15 phút. Sau khi tạo booking, bạn có thể thanh toán qua VNPAY sandbox.
                </p>
              </form>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
