import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { socket } from '../socketio';
import { getChatHistory, sendMessage } from '../services/chatService';
import './personui.css';

const PersonUI = () => {
  const { personId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [person, setPerson] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const typingTimeout = useRef(null);

  // Get current user ID and recipient info from navigation state
  const currentUserId = localStorage.getItem('userId');
  const recipientId = location.state?.recipientId;
  const recipientName = location.state?.recipientName;
  const recipientAvatar = location.state?.recipientAvatar;

  useEffect(() => {
    if (currentUserId && recipientId) {
      fetchChatHistory();
    }
  }, [currentUserId, recipientId]);

  const fetchChatHistory = async () => {
    try {
      setLoading(true);
      console.log('Fetching chat history between:', currentUserId, 'and', recipientId);
      
      const response = await getChatHistory(currentUserId, recipientId);
      console.log('Raw API response:', response);
      
      // Extract the data array from the response
      const history = response.data || response;
      console.log('Extracted history data:', history);
      
      // Ensure history is an array
      if (!Array.isArray(history)) {
        console.error('History is not an array:', history);
        setMessages([]);
        return;
      }
      
      // Transform the API response to match our message format
      const formattedMessages = history.map((msg, index) => ({
        id: msg._id || `msg_${index}`,
        text: msg.message || msg.text || '',
        sender: msg.senderId === currentUserId ? 'me' : 'them',
        time: msg.timestamp ? formatTime(msg.timestamp) : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: msg.status || 'sent'
      }));
      
      setMessages(formattedMessages);
      console.log('Chat history loaded:', formattedMessages);
      
    } catch (error) {
      console.error('Error fetching chat history:', error);
      // Fallback to empty messages if API fails
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  // Format time function
  const formatTime = (time) => {
    if (typeof time === 'string') {
      if (time === 'Yesterday') return 'Yesterday';
      if (time === '2 days ago') return '2 days ago';
      if (time === '3 days ago') return '3 days ago';
      return time;
    }
    
    // Handle Date objects and ISO strings
    const now = new Date();
    const messageTime = new Date(time);
    const diffInHours = (now - messageTime) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return messageTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return `${Math.floor(diffInHours / 24)} days ago`;
    }
  };

  useEffect(() => {
    // Set person info from navigation state
    if (recipientId && recipientName) {
      const personInfo = {
        id: recipientId,
        name: recipientName,
        avatar: recipientAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(recipientName)}&background=random&size=100`,
        status: 'online', // Default status
        roomId: personId
      };
      setPerson(personInfo);
      
      // Join the chat room via socket
      socket.emit('joinRoom', personId);
    }
  }, [recipientId, recipientName, recipientAvatar, personId]);

  useEffect(() => {
    // Listen for new messages in this chat
    const handleIncomingMessage = (data) => {
      console.log('New message in chat:', data);
      if (data.roomId === person?.roomId) {
        const newMessage = {
          id: Date.now(),
          text: data.message,
          sender: 'them',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'sent'
        };
        setMessages(prev => [...prev, newMessage]);
      }
    };

    // Listen for typing indicators
    const handleTyping = (data) => {
      if (data.roomId === person?.roomId) {
        setPartnerTyping(data.isTyping);
      }
    };

    // Listen for message status updates
    const handleMessageStatus = (data) => {
      if (data.roomId === person?.roomId) {
        setMessages(prev => 
          prev.map(msg => 
            msg.id === data.messageId 
              ? { ...msg, status: data.status }
              : msg
          )
        );
      }
    };

    socket.on('receiveMessage', handleIncomingMessage);
    socket.on('typing', handleTyping);
    socket.on('messageStatus', handleMessageStatus);

    return () => {
      socket.off('receiveMessage', handleIncomingMessage);
      socket.off('typing', handleTyping);
      socket.off('messageStatus', handleMessageStatus);
      
      // Leave the room when component unmounts
      if (person?.roomId) {
        socket.emit('leaveRoom', person.roomId);
      }
    };
  }, [person]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, partnerTyping]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (message.trim() && currentUserId && recipientId) {
      try {
        const messageData = {
          senderId: currentUserId,
          receiverId: recipientId,
          message: message.trim(),
          timestamp: new Date().toISOString()
        };

        console.log('Sending message data:', messageData);

        // Send message via API
        const sentMessage = await sendMessage(messageData);
        console.log('Message sent via API:', sentMessage);

        // Add message to local state
        const newMessage = {
          id: sentMessage._id || Date.now(),
          text: message.trim(),
          sender: 'me',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'sent'
        };

        setMessages(prev => [...prev, newMessage]);
        
        // Emit message to socket for real-time updates
        socket.emit('sendMessage', {
          roomId: personId, // Use personId as room identifier
          message: message.trim(),
          senderId: currentUserId,
          receiverId: recipientId,
          timestamp: new Date().toISOString()
        });

        setMessage('');
        
      } catch (error) {
        console.error('Error sending message:', error);
        alert('Failed to send message. Please try again.');
      }
    }
  };

  const handleTyping = () => {
    if (!isTyping && person?.roomId) {
      socket.emit('typing', { roomId: person.roomId, isTyping: true });
      setIsTyping(true);
    }

    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      if (person?.roomId) {
        socket.emit('typing', { roomId: person.roomId, isTyping: false });
        setIsTyping(false);
      }
    }, 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (loading) {
    return (
      <div className="person-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading chat...</p>
        </div>
      </div>
    );
  }

  if (!person) {
    return (
      <div className="person-container">
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h3>Error</h3>
          <p>Unable to load chat. Please go back and try again.</p>
          <button onClick={() => navigate('/')} className="retry-button">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="person-container">
      {/* Header */}
      <div className="person-header">
        <div className="header-left">
          <button className="back-button" onClick={() => navigate('/')}>
            ←
          </button>
          <div className="person-info">
            <img src={person.avatar} alt={person.name} className="person-avatar" />
            <div className="person-details">
              <h2 className="person-name">{person.name}</h2>
              <span className="person-status">{person.status}</span>
            </div>
          </div>
        </div>
        <div className="header-right">
          <button className="header-button">
            🔍
          </button>
          <button className="header-button">
            ⋮
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="messages-container">
        <div className="messages-list">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`message ${msg.sender === 'me' ? 'message-outgoing' : 'message-incoming'}`}
            >
              <div className="message-bubble">
                <p className="message-text">{msg.text}</p>
                <div className="message-meta">
                  <span className="message-time">{msg.time}</span>
                  {msg.sender === 'me' && (
                    <span className="message-status">
                      {msg.status === 'read' ? '✓✓' : '✓'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {/* Partner Typing Indicator */}
          {partnerTyping && (
            <div className="message message-incoming">
              <div className="message-bubble typing-indicator-bubble">
                <div className="typing-indicator">
                  <span>typing</span>
                  <div className="typing-dots">
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="input-container">
        <div className="input-wrapper">
          <button className="input-button">
            😊
          </button>
          <button className="input-button">
            📎
          </button>
          <div className="message-input-container">
            <input
              type="text"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                handleTyping();
              }}
              onKeyPress={handleKeyPress}
              placeholder="Type a message"
              className="message-input"
            />
          </div>
          {message.trim() ? (
            <button className="send-button" onClick={handleSendMessage}>
              ➤
            </button>
          ) : (
            <button className="mic-button">
              🎤
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PersonUI;
