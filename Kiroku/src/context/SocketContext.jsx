import React, { createContext, useContext, useEffect, useState } from "react";
import io from "socket.io-client";
import useAuth from "../hooks/useAuth";

const SocketContext = createContext();

export const useSocket = () => {
  return useContext(SocketContext);
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { getCurrentUser } = useAuth();

  // We need to know if user is logged in to connect?
  // Actually, we can connect anonymously but better to connect when we have a user.
  // We can just rely on the token being present in localStorage or passed in handshake if needed.
  // For now, basic connection.

  useEffect(() => {
    // 1. Initialize Socket
    // Use env var or default
    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
    // Strip /api if present for socket url, usually socket is on root
    const SOCKET_URL = API_URL.replace("/api", "");

    const newSocket = io(SOCKET_URL, {
      autoConnect: false, // We connect manually when we have a user? or just auto.
    });

    setSocket(newSocket);

    return () => newSocket.close();
  }, []);

  // 2. Connect/Disconnect based on Auth
  useEffect(() => {
    if (socket) {
      const token = localStorage.getItem("kiroku_token");
      if (token) {
        socket.auth = { token }; // Send token in handshake if backend verifies it (optional for now)
        socket.connect();
      } else {
        socket.disconnect();
      }
    }
  }, [socket]);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
};
