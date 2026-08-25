import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Api from '../utils/Api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import LoadingSpinner from '../components/LoadingSpinner';
import RatingModal from '../components/RatingModal';
import { Avatar, timeAgo, URGENCY_COLORS, STATUS_COLORS } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function RequestDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, joinRoom, leaveRoom } = useSocket();

  const [request, setRequest] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [ratingOpen, setRatingOpen] = useState(false);
  const [callOpen, setCallOpen] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const messagesEndRef = useRef(null);
  const typingTimeout = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reqRes, msgRes] = await Promise.all([
          Api.get(`/requests/${id}`),
          Api.get(`/messages/${id}`).catch(() => ({ data: { messages: [] } })),
        ]);
        setRequest(reqRes.data.request);
        setMessages(msgRes.data.messages || []);
      } catch (err) {
        toast.error('Request not found');
        navigate('/my-requests');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  useEffect(() => {
    if (!socket || !id) return;
    joinRoom(id);
    socket.on('receive_message', (msg) => {
      setMessages(prev => [...prev, msg]);
    });
    socket.on('user_typing', ({ userId, typing }) => {
      if (userId !== user._id) setTypingUser(typing ? userId : null);
    });
    return () => {
      leaveRoom(id);
      socket.off('receive_message');
      socket.off('user_typing');
    };
  }, [socket, id]);

  useEffect(() => { scrollToBottom(); }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;
    setSending(true);
    const content = newMessage.trim();
    setNewMessage('');
    try {
      const res = await Api.post(`/messages/${id}`, { content });
      const msgData = {
        ...res.data.message,
        roomId: id,
        senderId: { _id: user._id, name: user.name, avatar: user.avatar },
      };
      socket?.emit('send_message', msgData);
    } catch (err) {
      toast.error('Failed to send message');
      setNewMessage(content);
    } finally {
      setSending(false);
    }
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    socket?.emit('typing', { roomId: id, userId: user._id, typing: true });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket?.emit('typing', { roomId: id, userId: user._id, typing: false });
    }, 1500);
  };

  const updateStatus = async (status) => {
    try {
      await Api.put(`/requests/${id}/${status}`);
      setRequest(prev => ({ ...prev, status: status === 'complete' ? 'completed' : status }));
      toast.success('Status updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>;
  if (!request) return null;

  const isClient = String(request.clientId?._id) === user._id;
  const isExpert = request.expertId && String(request.expertId._id) === user._id;
  const otherUser = isClient ? request.expertId : request.clientId;
  const canChat = (isClient || isExpert) && request.expertId;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: request info */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card">
            <div className="flex gap-2 flex-wrap mb-3">
              <span className={`badge ${URGENCY_COLORS[request.urgency]}`}>{request.urgency}</span>
              <span className={`badge ${STATUS_COLORS[request.status]}`}>{request.status}</span>
              <span className="badge bg-gray-100 text-gray-600 capitalize">{request.category}</span>
            </div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">{request.title}</h1>
            <p className="text-gray-600 text-sm leading-relaxed">{request.description}</p>
            <p className="text-xs text-gray-400 mt-3">Posted {timeAgo(request.createdAt)}</p>

            {request.budget > 0 && (
              <p className="text-sm text-green-700 font-medium mt-2">Budget: ${request.budget}</p>
            )}
          </div>

          {/* Client info */}
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-500 mb-3">CLIENT</h3>
            <div className="flex items-center gap-3">
              <Avatar name={request.clientId?.name} avatar={request.clientId?.avatar} size="md" />
              <div>
                <p className="font-medium text-gray-900">{request.clientId?.name}</p>
                {request.clientId?.location && <p className="text-xs text-gray-500">{request.clientId.location}</p>}
              </div>
            </div>
          </div>

          {/* Expert info */}
          {request.expertId && (
            <div className="card">
              <h3 className="text-sm font-semibold text-gray-500 mb-3">EXPERT</h3>
              <div className="flex items-center gap-3">
                <Avatar name={request.expertId?.name} avatar={request.expertId?.avatar} size="md" />
                <div>
                  <p className="font-medium text-gray-900">{request.expertId?.name}</p>
                  <p className="text-xs text-yellow-600">⭐ {request.expertId?.rating?.toFixed(1) || '0.0'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="card space-y-2">
            <h3 className="text-sm font-semibold text-gray-500 mb-2">ACTIONS</h3>
            {isExpert && request.status === 'accepted' && (
              <button onClick={() => updateStatus('start')} className="btn-primary w-full text-sm">
                ▶ Start Working
              </button>
            )}
            {isExpert && request.status === 'in-progress' && (
              <button onClick={() => updateStatus('complete')} className="btn-success w-full text-sm">
                ✓ Mark Complete
              </button>
            )}
            {isClient && request.status === 'in-progress' && (
              <button onClick={() => updateStatus('complete')} className="btn-success w-full text-sm">
                ✓ Mark Resolved
              </button>
            )}
            {isClient && request.status === 'completed' && !request.isRated && (
              <button onClick={() => setRatingOpen(true)} className="btn-primary w-full text-sm">
                ⭐ Rate Expert
              </button>
            )}
            {isClient && request.status === 'pending' && (
              <button onClick={() => updateStatus('cancel')} className="btn-danger w-full text-sm">
                Cancel Request
              </button>
            )}
          </div>
        </div>

        {/* Right: Chat */}
        <div className="lg:col-span-3">
          <div className="card h-[600px] flex flex-col p-0 overflow-hidden">
            {/* Chat header */}
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <div className="flex items-center gap-2">
                {otherUser ? (
                  <>
                    <Avatar name={otherUser?.name} avatar={otherUser?.avatar} size="sm" />
                    <span className="font-medium text-sm text-gray-800">
                      {canChat ? otherUser?.name : 'Chat'}
                    </span>
                  </>
                ) : (
                  <span className="font-medium text-sm text-gray-500">💬 Chat (awaiting expert)</span>
                )}
              </div>
              {canChat && otherUser && (
                <button
                  onClick={() => setCallOpen(true)}
                  className="flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs rounded-lg transition-colors"
                >
                  📹 Video Call
                </button>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {!canChat ? (
                <div className="flex items-center justify-center h-full text-center">
                  <div>
                    <p className="text-4xl mb-3">⏳</p>
                    <p className="text-gray-500">Waiting for an expert to accept your request</p>
                  </div>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <p className="text-gray-400 text-sm">No messages yet. Say hello!</p>
                </div>
              ) : (
                messages.map((msg, i) => {
                  const isMine = String(msg.senderId?._id || msg.senderId) === user._id;
                  return (
                    <div key={i} className={`flex items-end gap-2 ${isMine ? 'flex-row-reverse' : ''}`}>
                      {!isMine && <Avatar name={msg.senderId?.name} avatar={msg.senderId?.avatar} size="sm" />}
                      <div className={`max-w-xs lg:max-w-sm px-3 py-2 rounded-2xl text-sm ${isMine ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-gray-100 text-gray-800 rounded-bl-sm'}`}>
                        <p>{msg.content}</p>
                        <p className={`text-xs mt-1 ${isMine ? 'text-blue-200' : 'text-gray-400'}`}>
                          {timeAgo(msg.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              {typingUser && (
                <div className="flex items-center gap-2">
                  <div className="px-3 py-2 bg-gray-100 rounded-2xl rounded-bl-sm">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            {canChat && (
              <form onSubmit={sendMessage} className="px-4 py-3 border-t border-gray-100 flex gap-2">
                <input
                  type="text"
                  className="input-field flex-1 text-sm"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={handleTyping}
                  disabled={!canChat}
                />
                <button type="submit" disabled={!newMessage.trim() || sending} className="btn-primary px-4 text-sm">
                  {sending ? '...' : 'Send'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {ratingOpen && (
        <RatingModal
          request={request}
          onClose={() => setRatingOpen(false)}
          onRated={() => setRequest(prev => ({ ...prev, isRated: true }))}
        />
      )}

      
    </div>
  );
}