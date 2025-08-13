// User Service for handling user-related API calls
// Replace these URLs with your actual backend endpoints

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://rapid-quest-backend-bohm.onrender.com/api';

// Get all users (excluding current user)
export const getAllUsers = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/getallusers`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch users');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};

// Get user by ID
export const getUserById = async (userId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching user:', error);
    throw error;
  }
};

// Create or get existing chat room between two users
export const createOrGetChatRoom = async (participantIds) => {
  try {
    const response = await fetch(`${API_BASE_URL}/chats/room`, {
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
      throw new Error('Failed to create/get chat room');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error creating/getting chat room:', error);
    throw error;
  }
};

// Search users by name or email
export const searchUsers = async (query) => {
  try {
    const response = await fetch(`${API_BASE_URL}/users/search?q=${encodeURIComponent(query)}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}` // If using JWT
      }
    });

    if (!response.ok) {
      throw new Error('Failed to search users');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error searching users:', error);
    throw error;
  }
}; 