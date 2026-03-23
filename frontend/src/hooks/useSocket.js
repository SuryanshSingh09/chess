import { useEffect, useState } from "react";
import { socketService } from "../services/socketService";
import { SOCKET_EVENTS } from "../constants";

export function useSocket() {
  const [socketReady, setSocketReady] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const socket = socketService.connect();

    const handleConnect = () => {
      console.log("✅ Connected to server");
      socketService.setConnected(true);
      setSocketReady(true);
      setError(null);
    };

    const handleConnectError = (err) => {
      console.error("❌ Connection error:", err);
      setError("Failed to connect to server");
    };

    socket.on(SOCKET_EVENTS.CONNECT, handleConnect);
    socket.on(SOCKET_EVENTS.CONNECT_ERROR, handleConnectError);

    return () => {
      socket.off(SOCKET_EVENTS.CONNECT, handleConnect);
      socket.off(SOCKET_EVENTS.CONNECT_ERROR, handleConnectError);
    };
  }, []);

  return {
    socketReady,
    error,
    socket: socketService,
    emit: (event, data) => socketService.emit(event, data),
    on: (event, callback) => socketService.on(event, callback),
    off: (event, callback) => socketService.off(event, callback)
  };
}
