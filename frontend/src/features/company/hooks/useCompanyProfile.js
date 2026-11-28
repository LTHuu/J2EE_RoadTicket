import { useState, useEffect, useCallback } from 'react';
import { getBusCompanyById, updateBusCompanyProfile } from '../api';

export function useCompanyProfile(companyId) {
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    if (!companyId) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getBusCompanyById(companyId);
      setCompany(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải thông tin nhà xe.');
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = async (updatedData) => {
    const data = await updateBusCompanyProfile(companyId, updatedData);
    setCompany(data);
    return data;
  };

  return { company, loading, error, refetch: fetchProfile, updateProfile };
}