import React, { useState } from 'react';

export default function CompanyEditModal({ company, onClose, onSave }) {
  const [form, setForm] = useState({
    name: company.name || '',
    legalName: company.legalName || '',
    foundedYear: company.foundedYear || '',
    hotline: company.hotline || company.phone || '',
    email: company.email || '',
    address: company.address || '',
    logoUrl: company.logoUrl || '',
    coverUrl: company.coverUrl || '',
    mainCorridors: company.mainCorridors || '',
    fleetTypes: company.fleetTypes || '',
    amenities: company.amenities || '',
    shuttlePolicy: company.shuttlePolicy || '',
    cancellationPolicy: company.cancellationPolicy || '',
    luggagePolicy: company.luggagePolicy || '',
    description: company.description || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError('');
      await onSave(form);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Cập nhật thất bại');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-box" style={{ maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h3>Cập nhật hồ sơ nhà xe</h3>
        <form onSubmit={handleSubmit} className="edit-form">
          <label>
            Tên hiển thị nhà xe
            <input
              type="text"
              value={form.name}
              maxLength={120}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </label>
          <label>
            Tên pháp lý doanh nghiệp
            <input
              type="text"
              value={form.legalName}
              maxLength={255}
              onChange={(e) => setForm({ ...form, legalName: e.target.value })}
            />
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <label>
              Hotline
              <input
                type="tel"
                value={form.hotline}
                maxLength={32}
                onChange={(e) => setForm({ ...form, hotline: e.target.value })}
                required
              />
            </label>
            <label>
              Năm thành lập
              <input
                type="text"
                inputMode="numeric"
                value={form.foundedYear}
                maxLength={4}
                onChange={(e) => setForm({ ...form, foundedYear: e.target.value })}
              />
            </label>
          </div>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              maxLength={255}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>
          <label>
            Địa chỉ trụ sở
            <input
              type="text"
              value={form.address}
              maxLength={1000}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </label>
          <label>
            Đường dẫn Logo
            <input
              type="text"
              value={form.logoUrl}
              maxLength={500}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
            />
          </label>
          <label>
            Đường dẫn Ảnh bìa
            <input
              type="text"
              value={form.coverUrl}
              maxLength={500}
              onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
            />
          </label>
          <label>
            Tuyến hoạt động chính
            <input
              type="text"
              value={form.mainCorridors}
              maxLength={2000}
              onChange={(e) => setForm({ ...form, mainCorridors: e.target.value })}
            />
          </label>
          <label>
            Dòng xe khai thác (ngăn cách bằng dấu phẩy)
            <input
              type="text"
              placeholder="Ví dụ: Giường nằm 40 chỗ, Limousine 22 phòng"
              value={form.fleetTypes}
              maxLength={2000}
              onChange={(e) => setForm({ ...form, fleetTypes: e.target.value })}
            />
          </label>
          <label>
            Tiện ích trên xe (ngăn cách bằng dấu phẩy)
            <input
              type="text"
              placeholder="Ví dụ: Wi-Fi, Điều hòa 2 chiều, Cổng sạc USB"
              value={form.amenities}
              maxLength={2000}
              onChange={(e) => setForm({ ...form, amenities: e.target.value })}
            />
          </label>
          <label>
            Giới thiệu ngắn (hiển thị trên banner)
            <textarea
              rows="2"
              value={form.description}
              maxLength={5000}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>
          <label>
            Chính sách trung chuyển
            <textarea
              rows="2"
              value={form.shuttlePolicy}
              maxLength={5000}
              onChange={(e) => setForm({ ...form, shuttlePolicy: e.target.value })}
            />
          </label>
          <label>
            Quy định đổi / hủy vé
            <textarea
              rows="2"
              value={form.cancellationPolicy}
              maxLength={5000}
              onChange={(e) => setForm({ ...form, cancellationPolicy: e.target.value })}
            />
          </label>
          <label>
            Quy định hành lý
            <textarea
              rows="2"
              value={form.luggagePolicy}
              maxLength={5000}
              onChange={(e) => setForm({ ...form, luggagePolicy: e.target.value })}
            />
          </label>

          {error && <p role="alert" style={{ color: '#b91c1c', margin: 0 }}>{error}</p>}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>
              Hủy
            </button>
            <button type="submit" className="btn-roadticket-blue" disabled={saving}>
              {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}