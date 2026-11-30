import { io, Socket } from 'socket.io-client';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const SOCKET_URL = API_BASE_URL.replace(/\/api\/?$/, '');

let socket: Socket | null = null;

export const getSocket = (accessToken: string): Socket => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      auth: { token: accessToken },
      withCredentials: true,
    });
  } else {
    socket.auth = { token: accessToken };
    if (!socket.connected) {
      socket.connect();
    }
  }

  return socket;
};

export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
