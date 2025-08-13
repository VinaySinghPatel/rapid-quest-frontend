# RapidQuest - WhatsApp-like Chat Application

A modern, responsive chat application built with React that mimics the WhatsApp Web interface. Built for the RapidQuest assignment task.

## Features

- **WhatsApp-like UI**: Exact replica of WhatsApp Web interface
- **Real-time Messaging**: Send and receive messages with real-time updates
- **Chat Management**: View all conversations, search contacts
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **Modern UI**: Clean, intuitive interface with smooth animations
- **Message Status**: Read receipts and delivery status
- **Search Functionality**: Search through contacts and messages

## Screenshots

### Home Page (Chat List)
- Header with RapidQuest branding
- Search functionality for contacts
- List of all chat conversations
- Unread message indicators
- New chat button

### Chat Interface
- Person name and status in header
- Message bubbles with proper styling
- Input area with emoji, attachment, and voice message options
- Real-time message updates
- Message timestamps and read status

## Technology Stack

- **Frontend**: React 19.1.1
- **Routing**: React Router DOM
- **Icons**: Lucide React
- **Styling**: CSS3 with CSS Variables
- **State Management**: React Hooks (useState, useEffect)
- **API Integration**: Fetch API with proper error handling

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd rapidquest
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## Project Structure

```
src/
├── component/
│   ├── homeui.jsx          # Home page with chat list
│   ├── homeui.css          # Home page styling
│   ├── personui.jsx        # Individual chat interface
│   ├── personui.css        # Chat interface styling
│   └── chatmsg-ui.jsx      # Message utility component
├── services/
│   └── chatService.js      # API functions for messaging
├── App.js                  # Main app with routing
├── App.css                 # Global styles and variables
└── index.js                # App entry point
```

## API Integration

The application includes a complete service layer for backend integration:

### Message Operations
- `sendMessage()` - Send new messages
- `getChatMessages()` - Fetch chat history
- `deleteMessage()` - Remove messages
- `editMessage()` - Modify existing messages

### Chat Operations
- `getUserChats()` - Get all user conversations
- `createChat()` - Start new conversations
- `markMessagesAsRead()` - Update read status

### Real-time Features
- WebSocket support for live messaging
- Message status updates
- Online/offline indicators

## Environment Variables

Create a `.env` file in the root directory:

```env
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_WS_URL=ws://localhost:3001
```

## Customization

### Colors
All WhatsApp colors are defined as CSS variables in `App.css`:

```css
:root {
  --whatsapp-green: #25d366;
  --whatsapp-dark-green: #128c7e;
  --whatsapp-light-green: #dcf8c6;
  --whatsapp-gray: #f0f2f5;
  --whatsapp-dark-gray: #667781;
  --whatsapp-light-gray: #ffffff;
  --whatsapp-border: #e9edef;
  --whatsapp-text: #111b21;
  --whatsapp-secondary-text: #667781;
}
```

### Adding New Features
- **New Message Types**: Extend the message object structure
- **File Sharing**: Add file upload functionality
- **Voice Messages**: Integrate audio recording
- **Group Chats**: Extend chat management

## Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run test suite
- `npm eject` - Eject from Create React App

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is created for educational purposes as part of the RapidQuest assignment.

## Support

For any questions or issues, please refer to the assignment requirements or contact your instructor.

---

**Built with ❤️ using React and modern web technologies**
