import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setConnected(false);
      }
      return;
    }

    const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5002';
    socketRef.current = io(SOCKET_URL, { transports: ['websocket', 'polling'] });

    socketRef.current.on('connect', () => {
      setConnected(true);
      socketRef.current.emit('register', user._id);
    });

    socketRef.current.on('disconnect', () => setConnected(false));

    socketRef.current.on('notification', (notification) => {
      setNotifications(prev => [{ ...notification, id: Date.now() }, ...prev.slice(0, 19)]);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [user]);

  const socket = socketRef.current;

  const joinRoom = (roomId) => socketRef.current?.emit('join_room', roomId);
  const leaveRoom = (roomId) => socketRef.current?.emit('leave_room', roomId);
  const clearNotifications = () => setNotifications([]);

  return (
    <SocketContext.Provider value={{ socket, connected, notifications, joinRoom, leaveRoom, clearNotifications }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);