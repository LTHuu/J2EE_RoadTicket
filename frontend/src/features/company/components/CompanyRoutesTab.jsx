import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getBusCompanyRoutes } from '../api';

export default function CompanyRoutesTab({ company }) {
  const navigate = useNavigate();
  const [routes, setRoutes] = useState(company?.routes || []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!company?.id) return;

    if (Array.isArray(company.routes) && company.routes.length > 0) {
      setRoutes(company.routes);
      return;
    }

    let isMounted = true;
    const loadRoutes = async () => {
      try {
        setLoading(true);
        const data = await getBusCompanyRoutes(company.id);
        if (isMounted) {
          setRoutes(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('Lỗi tải tuyến đường khai thác:', err);
        if (isMounted) setRoutes([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadRoutes();
    return () => {
      isMounted = false;
    };
  }, [company?.id, company?.routes]);

  const formatDuration = (minutes) => {
    if (!minutes || minutes <= 0) return 'Đang cập nhật';
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hrs} giờ ${mins} phút` : `${hrs} giờ`;
  };

  if (loading) {
    return (
      <div className="info-card" style={{ color: '#64748b' }}>
        Đang tải danh sách tuyến đường khai thác...
      </div>
    );
  }

  if (routes.length === 0) {
    return (
      <div className="info-card" style={{ color: '#334155' }}>
        Nhà xe hiện chưa công bố tuyến đường nào.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {routes.map((route) => {
        const price = route.minPrice ?? route.ticketPrice ?? 0;
        return (
          <div
            key={route.id || route.routeId}
            className="info-card"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', marginBottom: '6px' }}>
                {route.departureLocation} → {route.arrivalLocation}
              </div>
              <div style={{ display: 'flex', gap: '16px', fontSize: '13.5px', color: '#64748b', flexWrap: 'wrap' }}>
                {route.distanceKm && <span>Quãng đường: ~{route.distanceKm} km</span>}
                <span>Thời gian dự kiến: {formatDuration(route.durationMinutes)}</span>
                {route.tripCount && <span>Hiện có {route.tripCount} chuyến</span>}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '12px', color: '#64748b' }}>Giá vé chỉ từ</div>
                <div style={{ fontSize: '17px', fontWeight: 700, color: '#0066ff' }}>
                  {Number(price).toLocaleString('vi-VN')}đ
                </div>
              </div>
              <button
                type="button"
                className="btn-roadticket-blue"
                onClick={() =>
                  navigate(
                    `/trips?from=${encodeURIComponent(route.departureLocation)}&to=${encodeURIComponent(
                      route.arrivalLocation
                    )}`
                  )
                }
              >
                Tìm chuyến
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}