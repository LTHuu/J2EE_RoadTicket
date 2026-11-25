import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCompanyProfile } from '../hooks/useCompanyProfile';
import CompanyHeroBanner from '../components/CompanyHeroBanner';
import CompanyInfoTab from '../components/CompanyInfoTab';
import CompanyRoutesTab from '../components/CompanyRoutesTab';
import CompanyEditModal from '../components/CompanyEditModal';
import '../styles/CompanyProfile.css';

export default function BusCompanyProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { company, loading, error, updateProfile } = useCompanyProfile(id || 1);
  const [activeTab, setActiveTab] = useState('routes');
  const [isEditing, setIsEditing] = useState(false);

  const canEdit = Boolean(
    localStorage.getItem('accessToken') || localStorage.getItem('token')
  );

  if (loading) {
    return <div className="company-profile-container">Đang tải thông tin nhà xe...</div>;
  }

  if (error) {
    return (
      <div className="company-profile-container" style={{ color: '#dc2626' }}>
        {error}
      </div>
    );
  }

  if (!company) return null;

  return (
    <div className="company-profile-container">
      <button className="back-link-btn" onClick={() => navigate(-1)}>
        ← Quay lại danh sách nhà xe
      </button>

      <CompanyHeroBanner
        company={company}
        canEdit={canEdit}
        onOpenEdit={() => setIsEditing(true)}
      />

      <div className="profile-tabs">
        <button
          className={`tab-btn ${activeTab === 'routes' ? 'active' : ''}`}
          onClick={() => setActiveTab('routes')}
        >
          Tuyến đường khai thác
        </button>
        <button
          className={`tab-btn ${activeTab === 'info' ? 'active' : ''}`}
          onClick={() => setActiveTab('info')}
        >
          Giới thiệu & Chính sách
        </button>
      </div>

      {activeTab === 'routes' ? (
        <CompanyRoutesTab company={company} />
      ) : (
        <CompanyInfoTab company={company} />
      )}

      {isEditing && (
        <CompanyEditModal
          company={company}
          onClose={() => setIsEditing(false)}
          onSave={updateProfile}
        />
      )}
    </div>
  );
}