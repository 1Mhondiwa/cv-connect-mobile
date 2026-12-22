import { createContext, useContext } from 'react';
import { useAuth } from '../../lib/AuthContext';
import { useMessages } from './useMessages';

const ChatContext = createContext(null);

export const useChat = () => useContext(ChatContext);

// Lives above every screen, so the unread count is right wherever people are.
export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  return <ChatContext.Provider value={useMessages(user.user_id)}>{children}</ChatContext.Provider>;
};
