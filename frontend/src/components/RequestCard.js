import React from 'react';
import { Link } from 'react-router-dom';
import { timeAgo, URGENCY_COLORS, STATUS_COLORS, Avatar } from '../utils/helpers';

export default function RequestCard({ request, actions }) {
  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`badge ${URGENCY_COLORS[request.urgency]}`}>
              {request.urgency}
            </span>
            <span className={`badge ${STATUS_COLORS[request.status]}`}>
              {request.status}
            </span>
            <span className="badge bg-gray-100 text-gray-600 capitalize">
              {request.category}
            </span>
          </div>
          <Link to={`/requests/${request._id}`} className="text-base font-semibold text-gray-900 hover:text-blue-600 line-clamp-1">
            {request.title}
          </Link>
          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{request.description}</p>
        </div>
      </div>

      <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
        <div className="flex items-center gap-2">
          {request.clientId && (
            <>
              <Avatar name={request.clientId.name} avatar={request.clientId.avatar} size="sm" />
              <div>
                <p className="text-xs font-medium text-gray-700">{request.clientId.name}</p>
                <p className="text-xs text-gray-400">{timeAgo(request.createdAt)}</p>
              </div>
            </>
          )}
        </div>
        <div className="flex gap-2">
          {actions}
          <Link
            to={`/requests/${request._id}`}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            View →
          </Link>
        </div>
      </div>
    </div>
  );
}