import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Api from '../utils/Api';
import LoadingSpinner from '../components/LoadingSpinner';
import { Avatar, timeAgo, StarRating } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';

export default function ExpertProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const [expert, setExpert] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [expRes, ratRes] = await Promise.all([
          Api.get(`/users/${id}`),
          Api.get(`/ratings/expert/${id}`),
        ]);
        setExpert(expRes.data.user);
        setRatings(ratRes.data.ratings || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>;
  if (!expert) return <div className="text-center py-20 text-gray-500">Expert not found</div>;

  const availabilityColor = { available: 'text-green-600 bg-green-100', busy: 'text-yellow-700 bg-yellow-100', offline: 'text-gray-600 bg-gray-100' };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Profile header */}
      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div className="relative">
            <Avatar name={expert.name} avatar={expert.avatar} size="xl" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-gray-900">{expert.name}</h1>
              {expert.isVerified && (
                <span className="badge bg-blue-100 text-blue-700">✓ Verified Expert</span>
              )}
              <span className={`badge ${availabilityColor[expert.availability]}`}>
                {expert.availability}
              </span>
            </div>
            {expert.location && <p className="text-gray-500 mt-1">📍 {expert.location}</p>}

            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1">
                <StarRating rating={expert.rating} />
                <span className="text-sm font-medium text-gray-700 ml-1">{expert.rating?.toFixed(1) || '0.0'}</span>
                <span className="text-sm text-gray-400">({expert.totalReviews || 0} reviews)</span>
              </div>
              {expert.hourlyRate > 0 && (
                <span className="font-semibold text-green-700">${expert.hourlyRate}/hr</span>
              )}
            </div>

            {expert.bio && <p className="text-gray-700 mt-3">{expert.bio}</p>}

            {expert.skills?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {expert.skills.map((skill, i) => (
                  <span key={i} className="badge bg-blue-50 text-blue-700">{skill}</span>
                ))}
              </div>
            )}
          </div>
        </div>

        {user && user._id !== id && user.role === 'client' && (
          <div className="flex gap-3 mt-6 pt-4 border-t border-gray-100">
            <Link to="/create-request" className="btn-primary flex-1 text-center">
              📝 Post Request
            </Link>
          </div>
        )}
      </div>

      {/* Reviews */}
      <div className="card">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Reviews ({ratings.length})</h2>
        {ratings.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No reviews yet</p>
        ) : (
          <div className="space-y-4">
            {ratings.map(r => (
              <div key={r._id} className="border-b border-gray-100 pb-4 last:border-0">
                <div className="flex items-center gap-3 mb-2">
                  <Avatar name={r.clientId?.name} avatar={r.clientId?.avatar} size="sm" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">{r.clientId?.name}</p>
                    <p className="text-xs text-gray-400">{timeAgo(r.createdAt)}</p>
                  </div>
                  <div className="ml-auto">
                    <StarRating rating={r.rating} size="sm" />
                  </div>
                </div>
                {r.review && <p className="text-sm text-gray-600 ml-9">{r.review}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}