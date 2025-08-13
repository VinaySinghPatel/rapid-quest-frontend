// src/socketio.js
import { io } from 'socket.io-client';

const URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

export const socket = io(URL, {
  autoConnect: false, // Prevents automatic connection on initialization
  transports: ['websocket', 'polling'], // Fallback transport methods
  reconnection: true, // Enable reconnection
  reconnectionAttempts: 5, // Number of reconnection attempts
  reconnectionDelay: 1000, // Delay between reconnection attempts
});

export default socket; 