import React, { useEffect, useState } from 'react';
import {
  fetchCompanyTrips,
  fetchTripSeatMap,
  postAssignSeat,
  putMoveSeat,
  deleteCompanyTicket,
} from '../api';
import '../styles/CompanyProfile.css';

export default function CompanyTicketManager() {
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [seats, setSeats] = useState([]);
  const [activeSeat, setActiveSeat] = useState(null);
  const [targetSeatId, setTargetSeatId] = useState('');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    passengerName: '',
    passengerPhone: '',
    pickupLocation: '',
    dropoffLocation: '',
    status: 'CONFIRMED',
  });

  const loadTrips = async () => {
    try {
      setLoading(true);
      const data = await fetchCompanyTrips(selectedDate);
      setTrips(data);
      if (data.length > 0) {
        const current = data.find((t) => t.id === selectedTrip?.id) || data[0];
        setSelectedTrip(current);
      } else {
        setSelectedTrip(null);
        setSeats([]);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadSeatMap = async (tripId) => {
    if (!tripId) return;
    try {
      const data = await fetchTripSeatMap(tripId);
      setSeats(data);
    } catch (err) {
      alert(err.message);
    }
  };

  useEffect(() => {
    loadTrips();
  }, [selectedDate]);

  useEffect(() => {
    if (selectedTrip?.id) loadSeatMap(selectedTrip.id);
  }, [selectedTrip?.id]);

  const openSeatModal = (seat) => {
    setActiveSeat(seat);
    setTargetSeatId('');
    setForm({
      passengerName: '',
      passengerPhone: '',
      pickupLocation: '',
      dropoffLocation: '',
      status: 'CONFIRMED',
    });
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    try {
      await postAssignSeat(selectedTrip.id, { seatId: activeSeat.seatId, ...form });
      setActiveSeat(null);
      await loadSeatMap(selectedTrip.id);
      await loadTrips();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleMoveSeat = async () => {
    if (!targetSeatId) return alert('Vui lòng chọn ghế trống muốn đổi sang');
    try {
      await putMoveSeat(activeSeat.ticketId, Number(targetSeatId));
      setActiveSeat(null);
      await loadSeatMap(selectedTrip.id);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCancelTicket = async () => {
    if (!window.confirm(`Hủy vé ${activeSeat.ticketCode} (Ghế ${activeSeat.seatNumber})?`)) return;
    try {
      await deleteCompanyTicket(activeSeat.ticketId);
      setActiveSeat(null);
      await loadSeatMap(selectedTrip.id);
      await loadTrips();
    } catch (err) {
      alert(err.message);
    }
  };

  const floor1 = seats.filter((s) => s.floor === 1);
  const floor2 = seats.filter((s) => s.floor === 2);
  const freeSeats = seats.filter((s) => s.status === 'AVAILABLE');

  const renderSeat = (seat) => {
    const isFree = seat.status === 'AVAILABLE';
    const isConfirmed = seat.status === 'CONFIRMED';

    return (
      <div
        key={seat.seatId}
        onClick={() => openSeatModal(seat)}
        style={{
          background: isFree ? '#fff' : isConfirmed ? '#eff6ff' : '#fefce8',
          border: isFree ? '1px solid #cbd5e1' : isConfirmed ? '1.5px solid #2563eb' : '1.5px solid #eab308',
          borderRadius: '10px',
          padding: '10px',
          cursor: 'pointer',
          minHeight: '76px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <strong style={{ color: '#0f172a' }}>{seat.seatNumber}</strong>
          <span style={{ fontSize: '11px', fontWeight: 600, color: isFree ? '#64748b' : isConfirmed ? '#1d4ed8' : '#a16207' }}>
            {isFree ? 'Trống' : isConfirmed ? 'Đã thu tiền' : 'Giữ chỗ'}
          </span>
        </div>
        {isFree ? (
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>+ Bấm phân vé</span>
        ) : (
          <div style={{ fontSize: '12px', color: '#334155' }}>
            <div style={{ fontWeight: 600 }}>{seat.passengerName}</div>
            <div style={{ color: '#64748b' }}>{seat.passengerPhone}</div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="company-profile-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0, color: '#0f172a' }}>Điều hành chuyến & Phân vé theo ghế</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label style={{ fontWeight: 600, fontSize: '14px' }}>Ngày chạy:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '20px', alignItems: 'start' }}>
        <div className="info-card" style={{ padding: '16px' }}>
          <h3 style={{ marginTop: 0, fontSize: '16px' }}>Danh sách chuyến ({trips.length})</h3>
          {loading ? (
            <p>Đang tải...</p>
          ) : trips.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: '14px' }}>Không có chuyến xe nào trong ngày này.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {trips.map((t) => {
                const active = selectedTrip?.id === t.id;
                const time = new Date(t.departureTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
                return (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTrip(t)}
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      border: active ? '2px solid #0066ff' : '1px solid #e2e8f0',
                      background: active ? '#eff6ff' : '#f8fafc',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                      <span>{time}</span>
                      <span style={{ color: '#0066ff' }}>{t.soldSeats}/{t.totalSeats} ghế</span>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: '13.5px', margin: '4px 0' }}>{t.routeName}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Xe: {t.licensePlate} • {Number(t.ticketPrice || 0).toLocaleString('vi-VN')}đ
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="info-card">
          {!selectedTrip ? (
            <p style={{ color: '#64748b' }}>Chọn một chuyến xe bên trái để xem sơ đồ ghế.</p>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ margin: 0 }}>{selectedTrip.routeName}</h3>
                  <span style={{ fontSize: '13px', color: '#64748b' }}>Biển số: {selectedTrip.licensePlate}</span>
                </div>
                <div style={{ display: 'flex', gap: '12px', fontSize: '12.5px' }}>
                  <span>⬜ Trống ({freeSeats.length})</span>
                  <span style={{ color: '#1d4ed8', fontWeight: 600 }}>🟦 Đã thu tiền</span>
                  <span style={{ color: '#a16207', fontWeight: 600 }}>🟨 Giữ chỗ</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: floor2.length > 0 ? '1fr 1fr' : '1fr', gap: '20px' }}>
                <div>
                  <div style={{ fontWeight: 700, marginBottom: '10px' }}>Tầng 1 (Dãy dưới)</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                    {floor1.map(renderSeat)}
                  </div>
                </div>
                {floor2.length > 0 && (
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: '10px' }}>Tầng 2 (Dãy trên)</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                      {floor2.map(renderSeat)}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {activeSeat && (
        <div className="modal-backdrop">
          <div className="modal-box" style={{ maxWidth: '450px' }}>
            {activeSeat.status === 'AVAILABLE' ? (
              <>
                <h3>Phân vé nhanh — Ghế {activeSeat.seatNumber}</h3>
                <form onSubmit={handleAssignSubmit} className="edit-form">
                  <label>
                    Họ tên hành khách *
                    <input
                      type="text"
                      required
                      value={form.passengerName}
                      onChange={(e) => setForm({ ...form, passengerName: e.target.value })}
                    />
                  </label>
                  <label>
                    Số điện thoại *
                    <input
                      type="text"
                      required
                      value={form.passengerPhone}
                      onChange={(e) => setForm({ ...form, passengerPhone: e.target.value })}
                    />
                  </label>
                  <label>
                    Điểm đón
                    <input
                      type="text"
                      placeholder="VD: Bến xe Miền Tây"
                      value={form.pickupLocation}
                      onChange={(e) => setForm({ ...form, pickupLocation: e.target.value })}
                    />
                  </label>
                  <label>
                    Điểm trả
                    <input
                      type="text"
                      placeholder="VD: Bến xe Liên tỉnh Đà Lạt"
                      value={form.dropoffLocation}
                      onChange={(e) => setForm({ ...form, dropoffLocation: e.target.value })}
                    />
                  </label>
                  <label>
                    Trạng thái vé
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    >
                      <option value="CONFIRMED">Đã thu tiền tại quầy</option>
                      <option value="RESERVED">Giữ chỗ (Thu tiền khi lên xe)</option>
                    </select>
                  </label>
                  <div className="modal-actions">
                    <button type="button" className="btn-secondary" onClick={() => setActiveSeat(null)}>Đóng</button>
                    <button type="submit" className="btn-roadticket-blue">Xuất vé</button>
                  </div>
                </form>
              </>
            ) : (
              <>
                <h3>Chi tiết vé — Ghế {activeSeat.seatNumber}</h3>
                <div style={{ fontSize: '14px', lineHeight: 1.7, marginBottom: '16px' }}>
                  <div><strong>Mã vé:</strong> {activeSeat.ticketCode}</div>
                  <div><strong>Hành khách:</strong> {activeSeat.passengerName} ({activeSeat.passengerPhone})</div>
                  <div><strong>Điểm đón:</strong> {activeSeat.pickupLocation || 'Tại bến'}</div>
                  <div><strong>Điểm trả:</strong> {activeSeat.dropoffLocation || 'Tại bến'}</div>
                </div>

                <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', marginBottom: '16px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>Đổi sang ghế trống khác:</div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <select
                      value={targetSeatId}
                      onChange={(e) => setTargetSeatId(e.target.value)}
                      style={{ flex: 1, padding: '7px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    >
                      <option value="">-- Chọn ghế trống --</option>
                      {freeSeats.map((s) => (
                        <option key={s.seatId} value={s.seatId}>Ghế {s.seatNumber} (Tầng {s.floor})</option>
                      ))}
                    </select>
                    <button type="button" className="btn-roadticket-blue" onClick={handleMoveSeat}>Đổi ghế</button>
                  </div>
                </div>

                <div className="modal-actions" style={{ justifyContent: 'space-between' }}>
                  <button
                    type="button"
                    onClick={handleCancelTicket}
                    style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5', padding: '8px 14px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Hủy vé & Trả ghế
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => setActiveSeat(null)}>Đóng</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}