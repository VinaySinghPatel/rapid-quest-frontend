// Chat Service for handling API calls
// Replace these URLs with your actual backend endpoints

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://rapid-quest-backend-bohm.onrender.com/api';

// Get chat history between two users
export const getChatHistory = async (user1, user2) => {
  try {
    console.log('Fetching chat history between:', user1, 'and', user2);
    
    const response = await fetch(`${API_BASE_URL}/chats/history/${user1}/${user2}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
        // Add Authorization header if needed
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch chat history: ${response.status}`);
    }

    const data = await response.json();
    console.log('Chat history fetched:', data);
    return data;
  } catch (error) {
    console.error('Error fetching chat history:', error);
    throw error;
  }
};

// Send a message
export const sendMessage = async (messageData) => {
  try {
    console.log('Sending message:', messageData);
    
    const response = await fetch(`${API_BASE_URL}/chats/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
        // Add Authorization header if needed
      },
      body: JSON.stringify(messageData)
    });

    if (!response.ok) {
      throw new Error(`Failed to send message: ${response.status}`);
    }

    const data = await response.json();
    console.log('Message sent successfully:', data);
    return data;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

// Get messages for a specific chat
export const getChatMessages = async (chatId, limit = 50, offset = 0) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/chats/${chatId}/messages?limit=${limit}&offset=${offset}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}` // If using JWT
        }
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch messages');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching messages:', error);
    throw error;
  }
};

// Get all chats for the current user
export const getUserChats = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/chats`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}` // If using JWT
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch chats');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching chats:', error);
    throw error;
  }
};

// Create a new chat
export const createChat = async (participantIds) => {
  try {
    const response = await fetch(`${API_BASE_URL}/chats`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}` // If using JWT
      },
      body: JSON.stringify({
        participantIds,
        createdAt: new Date().toISOString()
      })
    });

    if (!response.ok) {
      throw new Error('Failed to create chat');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error creating chat:', error);
    throw error;
  }
};

// Create or get existing chat room between two users
export const createOrGetChatRoom = async (participantIds) => {
  try {
    console.log('Attempting to create/get chat room with participants:', participantIds);
    
    // Validate participant IDs
    if (!participantIds || participantIds.length !== 2 || participantIds.some(id => !id)) {
      console.error('Invalid participant IDs:', participantIds);
      throw new Error('Invalid participant IDs provided');
    }
    
    console.log('API URL:', `${API_BASE_URL}/chats/room`);
    
    // Try the original endpoint first
    const response = await fetch(`${API_BASE_URL}/chats/room`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
        // Temporarily removed Authorization header for testing
      },
      body: JSON.stringify({
        participantIds,
        createdAt: new Date().toISOString()
      })
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);

    if (!response.ok) {
      // If the endpoint doesn't exist, try alternative endpoints
      console.log('Primary endpoint failed, trying alternatives...');
      
      // Try alternative endpoint: /chats
      console.log('Trying alternative endpoint:', `${API_BASE_URL}/chats`);
      const altResponse = await fetch(`${API_BASE_URL}/chats`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
          // Temporarily removed Authorization header for testing
        },
        body: JSON.stringify({
          participantIds,
          createdAt: new Date().toISOString()
        })
      });

      console.log('Alternative response status:', altResponse.status);

      if (altResponse.ok) {
        const data = await altResponse.json();
        console.log('Alternative endpoint succeeded:', data);
        return data;
      }

      // If both endpoints fail, create a mock room ID for testing
      console.log('Both endpoints failed, creating mock room for testing');
      const mockRoomId = `room_${participantIds.sort().join('_')}_${Date.now()}`;
      return {
        id: mockRoomId,
        roomId: mockRoomId,
        participantIds,
        createdAt: new Date().toISOString()
      };
    }

    const data = await response.json();
    console.log('Primary endpoint succeeded:', data);
    return data;
  } catch (error) {
    console.error('Error creating/getting chat room:', error);
    
    // Fallback: create a mock room ID for testing
    console.log('Creating fallback mock room for testing');
    const mockRoomId = `room_${participantIds.sort().join('_')}_${Date.now()}`;
    return {
      id: mockRoomId,
      roomId: mockRoomId,
      participantIds,
      createdAt: new Date().toISOString()
    };
  }
};

// Mark messages as read
export const markMessagesAsRead = async (chatId, messageIds) => {
  try {
    const response = await fetch(`${API_BASE_URL}/messages/read`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}` // If using JWT
      },
      body: JSON.stringify({
        chatId,
        messageIds
      })
    });

    if (!response.ok) {
      throw new Error('Failed to mark messages as read');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error marking messages as read:', error);
    throw error;
  }
};

// Delete a message
export const deleteMessage = async (messageId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/messages/${messageId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}` // If using JWT
      }
    });

    if (!response.ok) {
      throw new Error('Failed to delete message');
    }

    return true;
  } catch (error) {
    console.error('Error deleting message:', error);
    throw error;
  }
};

// Edit a message
export const editMessage = async (messageId, newText) => {
  try {
    const response = await fetch(`${API_BASE_URL}/messages/${messageId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}` // If using JWT
      },
      body: JSON.stringify({
        text: newText,
        editedAt: new Date().toISOString()
      })
    });

    if (!response.ok) {
      throw new Error('Failed to edit message');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error editing message:', error);
    throw error;
  }
};

// WebSocket connection for real-time messaging (if using WebSockets)
export const initializeWebSocket = (chatId, onMessageReceived) => {
  const ws = new WebSocket(`${process.env.REACT_APP_WS_URL || 'ws://localhost:3001'}/chat/${chatId}`);
  
  ws.onopen = () => {
    console.log('WebSocket connected');
  };
  
  ws.onmessage = (event) => {
    try {
      const message = JSON.parse(event.data);
      onMessageReceived(message);
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  };
  
  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
  };
  
  ws.onclose = () => {
    console.log('WebSocket disconnected');
  };
  
  return ws;
}; 