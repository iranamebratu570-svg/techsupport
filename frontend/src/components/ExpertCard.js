import React from 'react';
import { Link } from 'react-router-dom';
import { Avatar } from '../utils/helpers';

export default function ExpertCard({ expert }) {
  const availabilityColor = {
    available: 'bg-green-400',
    busy: 'bg-yellow-400',
    offline: 'bg-gray-400',
  };

  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3">
        <div className="relative flex-shrink-0">
          <Avatar name={expert.name} avatar={expert.avatar} size="lg" />
          <span className={`absolute bottom-0 right-0 w-3 h-3 ${availabilityColor[expert.availability]} rounded-full border-2 border-white`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-gray-900">{expert.name}</h3>
            {expert.isVerified && (
              <span className="badge bg-blue-100 text-blue-700 text-xs">✓ Verified</span>
            )}
          </div>
          {expert.location && (
            <p className="text-xs text-gray-500 mt-0.5">📍 {expert.location}</p>
          )}
          <div className="flex items-center gap-1 mt-1">
            <span className="text-yellow-400 text-sm">⭐</span>
            <span className="text-sm font-medium text-gray-700">{expert.rating?.toFixed(1) || '0.0'}</span>
            <span className="text-xs text-gray-400">({expert.totalReviews || 0} reviews)</span>
          </div>
        </div>
        {expert.hourlyRate > 0 && (
          <div className="text-right flex-shrink-0">
            <p className="font-semibold text-gray-900">${expert.hourlyRate}/hr</p>
          </div>
        )}
      </div>

      {expert.bio && (
        <p className="text-sm text-gray-600 mt-3 line-clamp-2">{expert.bio}</p>
      )}

      {expert.skills?.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {expert.skills.slice(0, 5).map((skill, i) => (
            <span key={i} className="badge bg-blue-50 text-blue-700 text-xs">
              {skill}
            </span>
          ))}
          {expert.skills.length > 5 && (
            <span className="badge bg-gray-100 text-gray-500 text-xs">+{expert.skills.length - 5}</span>
          )}
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-gray-50 flex gap-2">
        <Link
          to={`/experts/${expert._id}`}
          className="btn-secondary text-sm py-1.5 flex-1 text-center"
        >
          View Profile
        </Link>
        <Link
          to={`/experts/${expert._id}`}
          state={{ startChat: true }}
          className="btn-primary text-sm py-1.5 flex-1 text-center"
        >
          Contact
        </Link>
      </div>
    </div>
  );
}