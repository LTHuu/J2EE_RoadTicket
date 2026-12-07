import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { resolveCompanyImageUrl } from '../api';

export default function CompanyHeroBanner({
  company,
  canEdit,
  showOperations,
  onOpenEdit,
}) {
  const navigate = useNavigate();
  const [previewImage, setPreviewImage] = useState(null);
  const [coverFailed, setCoverFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const coverSrc =
    resolveCompanyImageUrl(company.coverUrl || company.cover_url);

  const logoSrc =
    resolveCompanyImageUrl(company.logoUrl || company.logo_url);
  const hasCover = Boolean(coverSrc) && !coverFailed;
  const hasLogo = Boolean(logoSrc) && !logoFailed;

  const hotline =
    company.hotline ||
    company.phone ||
    'Chưa cập nhật';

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

  useEffect(() => {
    setCoverFailed(false);
    setLogoFailed(false);
  }, [company.id]);

  return (
    <>
      <div className="company-hero-card">
        <div
          className="company-cover"
          onClick={() =>
            hasCover &&
            setPreviewImage({
              src: coverSrc,
              title: `Ảnh bìa - ${company.name}`,
            })
          }
          title={hasCover ? 'Bấm để xem ảnh bìa kích thước lớn' : undefined}
          style={{ cursor: hasCover ? 'zoom-in' : 'default', position: 'relative' }}
        >
          {hasCover ? (
            <>
              <div
                className="company-cover-blur-bg"
                style={{ backgroundImage: `url(${coverSrc})` }}
              />
              <img
                src={coverSrc}
                alt={`Ảnh bìa ${company.name}`}
                className="company-cover-main-img"
                onError={() => setCoverFailed(true)}
              />
              <span className="cover-zoom-hint">Xem ảnh bìa</span>
            </>
          ) : (
            <span className="company-cover-placeholder">Nhà xe chưa cập nhật ảnh bìa</span>
          )}
        </div>

        <div className="company-hero-body">
          <div
            className="company-avatar"
            onClick={() =>
              hasLogo &&
              setPreviewImage({
                src: logoSrc,
                title: `Logo - ${company.name}`,
              })
            }
            title={hasLogo ? 'Bấm để xem logo' : undefined}
            style={{ cursor: hasLogo ? 'zoom-in' : 'default' }}
          >
            {hasLogo ? (
              <img
                src={logoSrc}
                alt={company.name}
                onError={() => setLogoFailed(true)}
              />
            ) : (
              <span className="company-logo-placeholder" aria-hidden="true">🚌</span>
            )}
          </div>

          <div className="company-main-meta">
            <div className="company-title-row">
              <h1>{company.name}</h1>
            </div>
            <p className="company-slogan">
              {company.description || 'Nhà xe chưa cập nhật nội dung giới thiệu.'}
            </p>

            <div className="company-quick-stats">
              <span>
                Hotline: <strong>{hotline}</strong>
              </span>
              <span>•</span>
              <span>
                Email: <strong>{company.email || 'Chưa cập nhật'}</strong>
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
            {showOperations && (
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
            )}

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