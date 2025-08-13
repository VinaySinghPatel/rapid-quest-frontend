# API Endpoints Required

This document outlines the API endpoints that need to be implemented on the backend to support the WhatsApp-like chat application.

## Base URL
```
http://localhost:3001/api
```

## Authentication
All endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## User Endpoints

### GET /api/users
Get all users (excluding the current authenticated user)

**Response:**
```json
[
  {
    "id": "user123",
    "name": "John Doe",
    "username": "johndoe",
    "email": "john@example.com",
    "avatar": "https://example.com/avatar.jpg",
    "status": "online",
    "isOnline": true,
    "lastMessage": "Hello there!",
    "lastMessageTime": "2024-01-15T10:30:00Z",
    "unreadCount": 2,
    "roomId": "room456"
  }
]
```

### GET /api/users/:id
Get user by ID

**Response:**
```json
{
  "id": "user123",
  "name": "John Doe",
  "username": "johndoe",
  "email": "john@example.com",
  "avatar": "https://example.com/avatar.jpg",
  "status": "online",
  "isOnline": true
}
```

### GET /api/users/search?q=query
Search users by name or email

**Response:**
```json
[
  {
    "id": "user123",
    "name": "John Doe",
    "email": "john@example.com",
    "avatar": "https://example.com/avatar.jpg"
  }
]
```

## Chat Endpoints

### POST /api/chats/room
Create or get existing chat room between two users

**Request Body:**
```json
{
  "participantIds": ["user123", "user456"],
  "createdAt": "2024-01-15T10:30:00Z"
}
```

**Response:**
```json
{
  "id": "room789",
  "roomId": "room789",
  "participantIds": ["user123", "user456"],
  "createdAt": "2024-01-15T10:30:00Z",
  "lastMessage": null,
  "lastMessageTime": null
}
```

### GET /api/chats
Get all chats for the current user

**Response:**
```json
[
  {
    "id": "room789",
    "participantIds": ["user123", "user456"],
    "lastMessage": "Hello there!",
    "lastMessageTime": "2024-01-15T10:30:00Z",
    "unreadCount": 2
  }
]
```

### GET /api/chats/:id/messages
Get messages for a specific chat

**Query Parameters:**
- `limit`: Number of messages to return (default: 50)
- `offset`: Number of messages to skip (default: 0)

**Response:**
```json
[
  {
    "id": "msg123",
    "text": "Hello there!",
    "senderId": "user123",
    "timestamp": "2024-01-15T10:30:00Z",
    "status": "delivered"
  }
]
```

### POST /api/messages
Send a message

**Request Body:**
```json
{
  "chatId": "room789",
  "text": "Hello there!",
  "senderId": "user123",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Response:**
```json
{
  "id": "msg123",
  "text": "Hello there!",
  "senderId": "user123",
  "timestamp": "2024-01-15T10:30:00Z",
  "status": "sent"
}
```

### PUT /api/messages/read
Mark messages as read

**Request Body:**
```json
{
  "chatId": "room789",
  "messageIds": ["msg123", "msg124"]
}
```

## WebSocket Events

### Client to Server
- `joinRoom`: Join a chat room
- `leaveRoom`: Leave a chat room
- `sendMessage`: Send a message to a room
- `typing`: Send typing indicator

### Server to Client
- `receiveMessage`: Receive a new message
- `typing`: Receive typing indicator
- `messageStatus`: Receive message status update

## Environment Variables

Set these environment variables on your backend:

```env
PORT=3001
JWT_SECRET=your_jwt_secret_here
DATABASE_URL=your_database_connection_string
```

## Notes

1. The `userId` is retrieved from localStorage on the frontend
2. All timestamps should be in ISO 8601 format
3. Implement proper error handling and validation
4. Use appropriate HTTP status codes
5. Implement rate limiting for production use
6. Add proper logging and monitoring 