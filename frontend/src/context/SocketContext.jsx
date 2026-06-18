import React, { createContext, useContext, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import { addLiveNotification } from '../store/slices/notificationSlice.js';

const SocketContext = createContext(null);

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const socketRef = useRef(null);
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    // Only connect if authenticated
    if (isAuthenticated && user) {
      // Establish connection. Vite configuration proxies this correctly
      const socketUrl = window.location.origin;
      socketRef.current = io(socketUrl, {
        transports: ['websocket'],
      });

      socketRef.current.on('connect', () => {
        console.log('Socket.IO connection established.');
        // Register current user with backend socket session
        socketRef.current.emit('register', user._id);
      });

      // Listen for incoming live notifications
      socketRef.current.on('notification', (data) => {
        console.log('Live notification received:', data);
        dispatch(addLiveNotification(data));
      });

      socketRef.current.on('disconnect', () => {
        console.log('Socket.IO disconnected.');
      });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [isAuthenticated, user, dispatch]);

  return (
    <SocketContext.Provider value={socketRef.current}>
      {children}
    </SocketContext.Provider>
  );
};
