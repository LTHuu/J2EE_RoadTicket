import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function CompanyRoutesTab({ company }) {
  const navigate = useNavigate();
  const routes = company.routes || [];

  if (routes.length === 0) {
    return (
      <div className="info-card">
        Nhà xe hiện chưa công bố tuyến đường nào.
      </div>
    );
  }

  return (
    <div className="routes-list">
      {routes.map((route) => (
        <div key={route.id} className="route-item-card">
          <div className="route-endpoints">
            <span className="city">{route.origin}</span>
            <span className="arrow">→</span>
            <span className="city">{route.destination}</span>
          </div>
          <div className="route-details">
            <span>Khoảng cách: {route.distanceKm} km</span>
            <span>•</span>
            <span>Thời gian dự kiến: {route.durationHours} giờ</span>
          </div>
          <div className="route-action">
            <span className="price">
              {Number(route.basePrice || 0).toLocaleString('vi-VN')} đ
            </span>
            <button
              className="btn-roadticket-blue"
              onClick={() =>
                navigate(
                  `/?origin=${encodeURIComponent(route.origin)}&destination=${encodeURIComponent(route.destination)}`
                )
              }
            >
              Tìm chuyến
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}