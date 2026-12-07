import React from 'react';

export default function CompanyInfoTab({ company }) {
  const fleetList = company.fleetTypes
    ? company.fleetTypes.split(',').map((item) => item.trim()).filter(Boolean)
    : [];

  const amenityList = company.amenities
    ? company.amenities.split(',').map((item) => item.trim()).filter(Boolean)
    : [];

  return (
    <div className="info-grid">
      <div className="info-card">
        <h3>Thông tin liên hệ & Trụ sở</h3>
        <ul className="info-list">
          <li>
            <strong>Tên doanh nghiệp:</strong> {company.legalName || company.name}
          </li>
          <li>
            <strong>Mã nhà xe:</strong> {company.code || 'Chưa cập nhật'}
          </li>
          <li>
            <strong>Năm thành lập:</strong> {company.foundedYear || 'Đang cập nhật'}
          </li>
          <li>
            <strong>Địa chỉ trụ sở:</strong> {company.address || 'Đang cập nhật'}
          </li>
          <li>
            <strong>Tổng đài đặt vé:</strong> {company.hotline || company.phone || 'Đang cập nhật'}
          </li>
          <li>
            <strong>Email hỗ trợ:</strong> {company.email || 'Đang cập nhật'}
          </li>
          <li>
            <strong>Tuyến hoạt động chính:</strong> {company.mainCorridors || 'Đang cập nhật'}
          </li>
        </ul>
      </div>

      <div className="info-card">
        <h3>Dòng xe, Tiện ích & Chính sách</h3>

        <div style={{ marginBottom: '12px' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
            Dòng xe khai thác:
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: '8px',
            }}
          >
            {fleetList.length === 0 && <span>Chưa cập nhật.</span>}
            {fleetList.map((fleet) => (
              <span
                key={fleet}
                style={{
                  background: '#eff6ff',
                  color: '#1d4ed8',
                  border: '1px solid #bfdbfe',
                  padding: '5px 12px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 500,
                }}
              >
                {fleet}
              </span>
            ))}
          </div>
        </div>

        {/* Tiện ích phục vụ trên xe */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
            Tiện ích phục vụ trên xe:
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            {amenityList.length === 0 && <span>Chưa cập nhật.</span>}
            {amenityList.map((item) => (
              <span
                key={item}
                style={{
                  background: '#f1f5f9',
                  color: '#334155',
                  border: '1px solid #cbd5e1',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 500,
                }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13.5px', color: '#475569', lineHeight: 1.55 }}>
          <div>
            <strong style={{ color: '#1e293b' }}>Chính sách trung chuyển:</strong>{' '}
            {company.shuttlePolicy || 'Nhà xe chưa cập nhật chính sách này.'}
          </div>
          <div>
            <strong style={{ color: '#1e293b' }}>Quy định đổi / hủy vé:</strong>{' '}
            {company.cancellationPolicy || 'Nhà xe chưa cập nhật chính sách này.'}
          </div>
          <div>
            <strong style={{ color: '#1e293b' }}>Quy định hành lý:</strong>{' '}
            {company.luggagePolicy || 'Nhà xe chưa cập nhật chính sách này.'}
          </div>
        </div>
      </div>
    </div>
  );
}