import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function CompanyHeroBanner({ company, canEdit, onOpenEdit }) {
  const navigate = useNavigate();
  const [previewImage, setPreviewImage] = useState(null);

  const coverSrc =
    company.coverUrl ||
    company.cover_url ||
    '/images/hinhnen_phuongtrang.jpg';

  const logoSrc =
    company.logoUrl ||
    company.logo_url ||
    '/images/logo_phuongtrang.png';

  const hotline =
    company.hotline ||
    company.phone ||
    '1900 6067';

  // Đóng khung xem ảnh khi nhấn phím ESC
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setPreviewImage(null);
      }
    };
    if (previewImage) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewImage]);

  return (
    <>
      <div className="company-hero-card">
        <div
          className="company-cover"
          onClick={() =>
            setPreviewImage({
              src: coverSrc,
              title: `Ảnh bìa - ${company.name}`,
            })
          }
          title="Bấm để xem ảnh bìa kích thước lớn"
          style={{ cursor: 'zoom-in', position: 'relative' }}
        >
          {/* Lớp nền mờ lấp đầy khoảng trống hai bên */}
          <div
            className="company-cover-blur-bg"
            style={{ backgroundImage: `url(${coverSrc})` }}
          />
          {/* Ảnh chính giữ nguyên độ nét gốc và thấy trọn 100% chiếc xe */}
          <img
            src={coverSrc}
            alt={`Ảnh bìa ${company.name}`}
            className="company-cover-main-img"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src =
                'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80';
            }}
          />
          <span className="cover-zoom-hint">Xem ảnh bìa</span>
        </div>

        <div className="company-hero-body">
          <div
            className="company-avatar"
            onClick={() =>
              setPreviewImage({
                src: logoSrc,
                title: `Logo - ${company.name}`,
              })
            }
            title="Bấm để xem logo"
            style={{ cursor: 'zoom-in' }}
          >
            <img
              src={logoSrc}
              alt={company.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src =
                  'https://cdn-icons-png.flaticon.com/512/3448/3448339.png';
              }}
            />
          </div>

          <div className="company-main-meta">
            <div className="company-title-row">
              <h1>{company.name}</h1>
              <span className="badge-verified">Đối tác xác thực</span>
            </div>
            <p className="company-slogan">
              {company.description || 'Dịch vụ vận tải hành khách đường dài chất lượng cao.'}
            </p>

            <div className="company-quick-stats">
              <span>
                <strong>4.8/5</strong> (320 đánh giá)
              </span>
              <span>•</span>
              <span>
                Hotline: <strong>{hotline}</strong>
              </span>
              <span>•</span>
              <span>
                Email: <strong>{company.email || 'cskh@nhaxe.vn'}</strong>
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
            <button
              type="button"
              className="btn-roadticket-blue"
              onClick={() =>
                navigate(
                  `/company/tickets?companyId=${company.id}&companyName=${encodeURIComponent(
                    company.name
                  )}`
                )
              }
            >
              Điều hành chuyến & Phân vé
            </button>

            {canEdit && (
              <button
                type="button"
                className="btn-primary-outline"
                onClick={onOpenEdit}
              >
                Chỉnh sửa hồ sơ
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Modal Lightbox phóng to hình ảnh */}
      {previewImage && (
        <div
          className="image-lightbox-backdrop"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="image-lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="image-lightbox-header">
              <span>{previewImage.title}</span>
              <button
                type="button"
                className="image-lightbox-close"
                onClick={() => setPreviewImage(null)}
                aria-label="Đóng"
              >
                ✕
              </button>
            </div>
            <img src={previewImage.src} alt={previewImage.title} />
          </div>
        </div>
      )}
    </>
  );
}