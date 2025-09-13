import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/axios';

export const useBugs = () => {
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false
  });

  const [filters, setFilters] = useState({
    status: '',
    severity: '',
    assignedTo: '',
    tags: '',
    dateFrom: '',
    dateTo: '',
    sort: 'createdAt:desc'
  });

  const fetchBugs = async (customFilters = {}, isLoadMore = false, resetPagination = false) => {
    try {
      setLoading(true);
      setError(null);

      let currentPage = 1;

      if (isLoadMore && !resetPagination) {
        currentPage = pagination.page + 1;
      } else if (resetPagination) {
        setBugs([]);
        currentPage = 1;
      } else {
        currentPage = pagination.page || 1;
      }

      const mergedFilters = { ...filters, ...customFilters };
      const params = {
        page: currentPage,
        pageSize: pagination.pageSize,
        ...mergedFilters
      };

      // Remove empty parameters
      Object.keys(params).forEach(key => {
        if (!params[key]) delete params[key];
      });

      const response = await api.get('/bugs', { params });
      const { items, pagination: paginationData } = response.data.data;

      if (isLoadMore && !resetPagination) {
        setBugs(prevBugs => [...prevBugs, ...items]);
      } else {
        setBugs(items);
      }
      setPagination(paginationData);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch bugs');
    } finally {
      setLoading(false);
    }
  };

  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const nextPage = () => {
    if (pagination.hasNext) {
      setPagination(prev => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const prevPage = () => {
    if (pagination.hasPrev) {
      setPagination(prev => ({ ...prev, page: prev.page - 1 }));
    }
  };

  const loadMore = async () => {
    if (pagination.hasNext && !loading) {
      await fetchBugs({}, true, false);
    }
  };

  const deleteBug = async (bugId) => {
    try {
      await api.delete(`/bugs/${bugId}`);

      // Remove the bug from current state
      setBugs(prevBugs => prevBugs.filter(bug => bug._id !== bugId));

      // Update pagination total count
      setPagination(prev => ({
        ...prev,
        total: prev.total - 1
      }));

      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err.response?.data?.message || 'Failed to delete bug'
      };
    }
  };

  const regenerateAITags = async (bugId) => {
    try {
      const response = await api.post(`/bugs/${bugId}/tags/ai`);
      const updatedBug = response.data.data;

      // Update the bug in current state
      setBugs(prevBugs =>
        prevBugs.map(bug =>
          bug._id === bugId ? updatedBug : bug
        )
      );

      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err.response?.data?.message || 'Failed to regenerate AI tags'
      };
    }
  };

  const refreshBugs = () => {
    fetchBugs({}, false, true); // Reset pagination and fetch from beginning
  };

  // Initial load
  useEffect(() => {
    fetchBugs({}, false, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle filter changes
  useEffect(() => {
    fetchBugs({}, false, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  return {
    bugs,
    loading,
    error,
    pagination,
    filters,
    updateFilters,
    nextPage,
    prevPage,
    loadMore,
    fetchBugs,
    refreshBugs,
    deleteBug,
    regenerateAITags
  };
};