import React, { useState, useEffect } from 'react';
import Api from '../utils/Api';
import ExpertCard from '../components/ExpertCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { CATEGORIES } from '../utils/helpers';

export default function BrowseExperts() {
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', skill: '', location: '', availability: '', minRating: '' });

  const fetchExperts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.skill) params.skill = filters.skill;
      if (filters.location) params.location = filters.location;
      if (filters.availability) params.availability = filters.availability;
      if (filters.minRating) params.minRating = filters.minRating;
      const res = await Api.get('/users/experts', { params });
      setExperts(res.data.experts || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchExperts(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchExperts();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Find Tech Experts</h1>
        <p className="text-gray-500 mt-1">Connect with verified professionals ready to help</p>
      </div>

      {/* Filters */}
      <form onSubmit={handleSearch} className="card mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            className="input-field"
            placeholder="Search experts..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
          <input
            type="text"
            className="input-field"
            placeholder="Skill (e.g. Linux)"
            value={filters.skill}
            onChange={(e) => setFilters({ ...filters, skill: e.target.value })}
          />
          <input
            type="text"
            className="input-field"
            placeholder="Location"
            value={filters.location}
            onChange={(e) => setFilters({ ...filters, location: e.target.value })}
          />
          <select
            className="input-field"
            value={filters.availability}
            onChange={(e) => setFilters({ ...filters, availability: e.target.value })}
          >
            <option value="">Any availability</option>
            <option value="available">Available</option>
            <option value="busy">Busy</option>
          </select>
          <button type="submit" className="btn-primary">Search</button>
        </div>
      </form>

      {/* Results */}
      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" text="Finding experts..." />
        </div>
      ) : experts.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-5xl mb-4">🔍</p>
          <h3 className="text-xl font-semibold text-gray-700">No experts found</h3>
          <p className="text-gray-500 mt-2">Try adjusting your search filters</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-4">{experts.length} expert{experts.length !== 1 ? 's' : ''} found</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {experts.map(expert => (
              <ExpertCard key={expert._id} expert={expert} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}