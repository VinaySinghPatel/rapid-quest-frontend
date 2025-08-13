import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { socket } from '../socketio';
import { getAllUsers } from '../services/userService';
import { createOrGetChatRoom } from '../services/chatService';
import './homeui.css';

const HomeUI = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Get current user ID from localStorage
  const currentUserId = localStorage.getItem('userId');

  useEffect(() => {
    // Save the user ID to localStorage if not already set
    if (!currentUserId) {
      localStorage.setItem('userId', '68907f0253279e8c6954b1d9');
      console.log('User ID saved to localStorage:', '68907f0253279e8c6954b1d9');
    }
    
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch all users from API
      const usersData = await getAllUsers();
      
      console.log('Users fetched from API:', usersData);
      
      // Filter out current user and format user data
      const currentUserId = localStorage.getItem('userId');
      console.log('Current user ID from localStorage:', currentUserId);
      
      const formattedUsers = usersData
        .filter(user => user._id !== currentUserId) // Use _id instead of id
        .map(user => ({
          id: user._id, // Map _id to id for consistency
          _id: user._id, // Keep original _id as well
          name: user.name || user.username || 'Unknown User',
          lastMessage: user.lastMessage || 'Start a conversation',
          time: user.lastMessageTime ? formatTime(user.lastMessageTime) : 'New',
          unreadCount: user.unreadCount || 0,
          avatar: user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || user.username || 'U')}&background=random&size=100`,
          isTyping: false,
          lastMessageStatus: 'none',
          status: user.status || 'offline',
          roomId: user.roomId || null,
          email: user.email,
          isOnline: user.isOnline || false
        }));
      
      console.log('Formatted users:', formattedUsers);
      setUsers(formattedUsers);
      
      // Join existing chat rooms
      formattedUsers.forEach(user => {
        if (user.roomId) {
          socket.emit('joinRoom', user.roomId);
        }
      });
      
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to load users. Please try again.');
      
      // Fallback to mock data if API fails
      setUsers(getMockUsers());
    } finally {
      setLoading(false);
    }
  };

  // Fallback mock data if API fails
  const getMockUsers = () => [
    {
      id: 'user2',
      name: 'Alex Rodriguez',
      lastMessage: 'Hey! How was your weekend?',
      time: '10:30 AM',
      unreadCount: 3,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
      isTyping: false,
      lastMessageStatus: 'read',
      status: 'online',
      roomId: null,
      email: 'alex@example.com',
      isOnline: true
    },
    {
      id: 'user3',
      name: 'Michael Chen',
      lastMessage: 'Thanks for the help with the project!',
      time: 'Yesterday',
      unreadCount: 1,
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
      isTyping: false,
      lastMessageStatus: 'delivered',
      status: 'last seen yesterday at 9:15 AM',
      roomId: null,
      email: 'michael@example.com',
      isOnline: false
    }
  ];

  const handleUserClick = async (user) => {
    try {
      console.log('User clicked:', user);
      const currentUserId = localStorage.getItem('userId');
      console.log('Current user ID:', currentUserId);
      console.log('User ID from clicked user:', user.id);
      
      // Ensure both IDs are valid
      if (!currentUserId || !user.id) {
        console.error('Missing user IDs:', { currentUserId, user_id: user.id });
        alert('Error: Missing user information. Please refresh the page.');
        return;
      }
      
      const participantIds = [currentUserId, user.id];
      console.log('Participant IDs:', participantIds);
      
      // Create or get existing chat room
      const chatRoom = await createOrGetChatRoom(participantIds);
      
      console.log('Chat room created/retrieved:', chatRoom);
      
      // Update user with room ID
      setUsers(prevUsers => 
        prevUsers.map(u => 
          u.id === user.id ? { ...u, roomId: chatRoom.roomId || chatRoom.id } : u
        )
      );
      
      // Join the room via socket
      if (chatRoom.roomId || chatRoom.id) {
        socket.emit('joinRoom', chatRoom.roomId || chatRoom.id);
      }
      
      // Navigate to chat
      navigate(`/chat/${chatRoom.roomId || chatRoom.id}`, { 
        state: { 
          recipientId: user.id, 
          recipientName: user.name,
          recipientAvatar: user.avatar 
        } 
      });
      
    } catch (err) {
      console.error('Error creating chat room:', err);
      alert('Failed to create chat room. Please try again.');
    }
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Listen for new messages
  useEffect(() => {
    const handleNewMessage = (data) => {
      console.log('New message received:', data);
      setUsers(prevUsers => {
        return prevUsers.map(user => {
          if (user.roomId === data.roomId) {
            return {
              ...user,
              lastMessage: data.message,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              unreadCount: user.unreadCount + 1,
              lastMessageStatus: 'delivered'
            };
          }
          return user;
        });
      });
    };

    // Listen for typing indicators
    const handleTyping = (data) => {
      console.log('Typing indicator:', data);
      setUsers(prevUsers => {
        return prevUsers.map(user => {
          if (user.roomId === data.roomId) {
            return {
              ...user,
              isTyping: data.isTyping
            };
          }
          return user;
        });
      });
    };

    // Listen for message status updates
    const handleMessageStatus = (data) => {
      setUsers(prevUsers => {
        return prevUsers.map(user => {
          if (user.roomId === data.roomId) {
            return {
              ...user,
              lastMessageStatus: data.status
            };
          }
          return user;
        });
      });
    };

    socket.on('receiveMessage', handleNewMessage);
    socket.on('typing', handleTyping);
    socket.on('messageStatus', handleMessageStatus);

    return () => {
      socket.off('receiveMessage', handleNewMessage);
      socket.off('typing', handleTyping);
      socket.off('messageStatus', handleMessageStatus);
    };
  }, []);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'sent':
        return '✓';
      case 'delivered':
        return '✓✓';
      case 'read':
        return '✓✓';
      default:
        return '';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'read':
        return '#53bdeb';
      default:
        return 'var(--whatsapp-secondary-text)';
    }
  };

  const formatTime = (time) => {
    if (typeof time === 'string') {
      if (time === 'Yesterday') return 'Yesterday';
      if (time === '2 days ago') return '2 days ago';
      if (time === '3 days ago') return '3 days ago';
      return time;
    }
    
    // Handle Date objects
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

  if (loading) {
    return (
      <div className="home-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading users...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="home-container">
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h3>Error</h3>
          <p>{error}</p>
          <button onClick={fetchUsers} className="retry-button">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="home-container">
      {/* Header */}
      <div className="home-header">
        <div className="header-left">
          <button className="menu-button">
            ☰
          </button>
          <h1 className="app-title">RapidQuest</h1>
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

      {/* Search Bar */}
      <div className="search-container">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search users by name or email"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {/* Users List */}
      <div className="chat-list">
        {filteredUsers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <h3>No users found</h3>
            <p>Try searching with different keywords</p>
          </div>
        ) : (
          filteredUsers.map((user) => (
            <div
              key={user.id}
              className="chat-item"
              onClick={() => handleUserClick(user)}
            >
              <div className="chat-avatar">
                <img src={user.avatar} alt={user.name} />
                {user.unreadCount > 0 && (
                  <div className="unread-badge">{user.unreadCount}</div>
                )}
                {user.isOnline && (
                  <div className="online-indicator"></div>
                )}
              </div>
              <div className="chat-info">
                <div className="chat-header">
                  <h3 className="chat-name">{user.name}</h3>
                  <span className="chat-time">{formatTime(user.time)}</span>
                </div>
                <div className="chat-preview">
                  {user.isTyping ? (
                    <div className="typing-indicator">
                      <span>typing</span>
                      <div className="typing-dots">
                        <div className="typing-dot"></div>
                        <div className="typing-dot"></div>
                        <div className="typing-dot"></div>
                      </div>
                    </div>
                  ) : (
                    <div className="last-message-container">
                      <p className="last-message">{user.lastMessage}</p>
                      {user.lastMessageStatus && user.lastMessageStatus !== 'none' && (
                        <span 
                          className="message-status-icon"
                          style={{ color: getStatusColor(user.lastMessageStatus) }}
                        >
                          {getStatusIcon(user.lastMessageStatus)}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                {user.email && (
                  <div className="user-email">{user.email}</div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* New Chat Button */}
      <button className="new-chat-button" onClick={() => setSearchQuery('')}>
        ✏️
      </button>
    </div>
  );
};

export default HomeUI;
