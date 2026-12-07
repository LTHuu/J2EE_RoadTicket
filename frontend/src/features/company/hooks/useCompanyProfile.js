import { useState, useEffect, useCallback } from 'react';
import {
  getBusCompanyById,
  getMyBusCompanyProfile,
  updateBusCompanyProfile,
  updateMyBusCompanyProfile,
} from '../api';

export function useCompanyProfile(companyId, isOwnProfile = false) {
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    if (!isOwnProfile && !companyId) return;
    try {
      setLoading(true);
      setError(null);
      const data = isOwnProfile
        ? await getMyBusCompanyProfile()
        : await getBusCompanyById(companyId);
      setCompany(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          err.message ||
          'Không thể tải thông tin nhà xe.',
      );
    } finally {
      setLoading(false);
    }
  }, [companyId, isOwnProfile]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = async (updatedData) => {
    const data = isOwnProfile
      ? await updateMyBusCompanyProfile(updatedData)
      : await updateBusCompanyProfile(companyId, updatedData);
    setCompany(data);
    return data;
  };

  return { company, loading, error, refetch: fetchProfile, updateProfile };
}