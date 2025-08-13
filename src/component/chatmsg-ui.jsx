import React from 'react';

// Utility component for chat message handling
const ChatMsgUi = ({ message, onDelete, onEdit }) => {
  const handleDelete = () => {
    if (onDelete) {
      onDelete(message.id);
    }
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit(message.id, message.text);
    }
  };

  return (
    <div className="chat-message-utility">
      {/* This component can be used for additional message functionality */}
      <div className="message-actions">
        {onEdit && (
          <button onClick={handleEdit} className="action-button edit">
            Edit
          </button>
        )}
        {onDelete && (
          <button onClick={handleDelete} className="action-button delete">
            Delete
          </button>
        )}
      </div>
    </div>
  );
};

export default ChatMsgUi;
