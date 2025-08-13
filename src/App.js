import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import HomeUI from './component/homeui';
import PersonUI from './component/personui';
import { socket } from './socketio';

function App() {
  useEffect(() => {
    // Connect to the server
    socket.connect();

    socket.on('connect', () => {
      console.log('Connected to RapidQuest server');
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
    });

    // Event listener for receiving messages
    socket.on('receiveMessage', (data) => {
      console.log('New message received:', data);
    });

    // Event listener for typing indicators
    socket.on('typing', (data) => {
      console.log('Typing indicator:', data);
    });

    // Cleanup on unmount
    return () => {
      socket.off('receiveMessage');
      socket.off('typing');
      socket.off('connect');
      socket.off('disconnect');
      socket.off('connect_error');
      socket.disconnect();
    };
  }, []);

  return (
    <Router>
      <div className="App">
        <div className="whatsapp-container">
          <Routes>
            <Route path="/" element={<HomeUI />} />
            <Route path="/chat/:personId" element={<PersonUI />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
