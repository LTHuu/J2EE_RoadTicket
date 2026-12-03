import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllBusCompanies } from '../api';
import '../styles/CompanyProfile.css';

const DEFAULT_BUS_ICON = 'https://cdn-icons-png.flaticon.com/512/3448/3448339.png';
const ITEMS_PER_PAGE = 4;

export default function ListBusCompany() {
  const [companies, setCompanies] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    getAllBusCompanies()
      .then((data) => {
        setCompanies(Array.isArray(data) ? data : data.content || []);
        setCurrentPage(1);
      })
      .catch((err) => setError(err.message || 'Không thể tải danh sách nhà xe'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="company-profile-container">Đang tải danh sách nhà xe...</div>;
  if (error) return <div className="company-profile-container" style={{ color: '#dc2626' }}>{error}</div>;

  const totalPages = Math.ceil(companies.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentCompanies = companies.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="company-profile-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
        <h2 style={{ margin: 0, color: '#0f172a' }}>Danh sách đối tác nhà xe</h2>
      </div>

      {companies.length === 0 ? (
        <div className="info-card">Hiện chưa có nhà xe nào trong hệ thống.</div>
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {currentCompanies.map((company) => {
              const companyName = company.name || company.companyName || 'Nhà xe đối tác';
              const hotline = company.hotline || company.phone || 'Đang cập nhật';
              const email = company.email || 'cskh@roadticket.vn';
              const address = company.address || 'Hệ thống văn phòng toàn quốc';
              const code = company.code || `NX-${company.id}`;
              const logo = company.logoUrl || company.logo || DEFAULT_BUS_ICON;

              return (
                <div
                  key={company.id}
                  className="info-card"
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '20px',
                    width: '100%',
                  }}
                >
                  {/* Cột 1: Logo, Tên nhà xe, Mô tả & Tiện ích nổi bật */}
                  <div style={{ flex: '1 1 420px', minWidth: '280px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                      <img
                        src={logo}
                        alt={companyName}
                        style={{
                          width: '56px',
                          height: '56px',
                          borderRadius: '10px',
                          objectFit: 'cover',
                          background: '#f0f4ff',
                          border: '1px solid #e2e8f0',
                          flexShrink: 0,
                        }}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = DEFAULT_BUS_ICON;
                        }}
                      />
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <h3 style={{ margin: 0, fontSize: '18px', color: '#0f172a' }}>{companyName}</h3>
                          <span className="badge-verified">Đối tác xác thực</span>
                          <span
                            style={{
                              fontSize: '12px',
                              color: '#475569',
                              background: '#f1f5f9',
                              padding: '2px 8px',
                              borderRadius: '6px',
                              fontWeight: 600,
                            }}
                          >
                            Mã: {code}
                          </span>
                        </div>
                        <div style={{ fontSize: '13px', color: '#f59e0b', fontWeight: 600, marginTop: '4px' }}>
                          ★ 4.8/5 <span style={{ color: '#64748b', fontWeight: 400 }}>(320+ đánh giá từ hành khách)</span>
                        </div>
                      </div>
                    </div>

                    <p style={{ margin: '0 0 12px', fontSize: '14px', color: '#475569', lineHeight: 1.5 }}>
                      {company.description || 'Dịch vụ vận tải hành khách đường dài chất lượng cao.'}
                    </p>

                    {/* TODO: Surface legalName, foundedYear, and mainCorridors in the company summary. */}
                    {/* TODO: Replace fixed tags with company.fleetTypes and company.amenities from the API. */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {['Xe giường nằm / Limousine', 'Đặt vé trực tuyến 24/7', 'Hỗ trợ đổi trả vé'].map((tag) => (
                        <span
                          key={tag}
                          style={{
                            fontSize: '12px',
                            color: '#0369a1',
                            background: '#f0f9ff',
                            border: '1px solid #bae6fd',
                            padding: '3px 10px',
                            borderRadius: '999px',
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Cột 2: Thông tin liên hệ & Trụ sở */}
                  <div
                    style={{
                      flex: '1 1 260px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      padding: '12px 16px',
                      background: '#f8fafc',
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                      fontSize: '13px',
                      color: '#334155',
                    }}
                  >
                    <div>
                      <span style={{ color: '#64748b' }}>Tổng đài đặt vé: </span>
                      <strong style={{ color: '#0f172a', fontSize: '14px' }}>{hotline}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Email hỗ trợ: </span>
                      <strong>{email}</strong>
                    </div>
                    <div style={{ lineHeight: 1.4 }}>
                      <span style={{ color: '#64748b' }}>Trụ sở chính: </span>
                      <span>{address}</span>
                    </div>
                  </div>

                  {/* Cột 3: Nút hành động */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-end',
                      justifyContent: 'center',
                      gap: '8px',
                      flexShrink: 0,
                    }}
                  >
                    {/* TODO: Render the real company status instead of always showing active. */}
                    <span style={{ fontSize: '12px', color: '#16a34a', fontWeight: 600 }}>
                      ● Đang hoạt động
                    </span>
                    <button
                      type="button"
                      className="btn-roadticket-blue"
                      style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}
                      onClick={() => navigate(`/bus-companies/${company.id}`)}
                    >
                      Xem hồ sơ nhà xe
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Thanh điều hướng phân trang */}
          {totalPages > 1 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '8px',
                marginTop: '28px',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: currentPage === 1 ? '#f1f5f9' : '#ffffff',
                  color: currentPage === 1 ? '#94a3b8' : '#334155',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                }}
              >
                ← Trang trước
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => {
                const isActive = page === currentPage;
                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => handlePageChange(page)}
                    style={{
                      minWidth: '38px',
                      height: '38px',
                      borderRadius: '8px',
                      border: isActive ? '1px solid #0066ff' : '1px solid #cbd5e1',
                      background: isActive ? '#0066ff' : '#ffffff',
                      color: isActive ? '#ffffff' : '#334155',
                      fontWeight: 600,
                      fontSize: '14px',
                      cursor: 'pointer',
                    }}
                  >
                    {page}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: currentPage === totalPages ? '#f1f5f9' : '#ffffff',
                  color: currentPage === totalPages ? '#94a3b8' : '#334155',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                }}
              >
                Trang sau →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}