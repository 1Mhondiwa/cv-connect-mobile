import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import { refresh, useApi } from '../../lib/queries';
import { getSocket, onLive } from '../../lib/realtime';

const CONVERSATIONS = '/message/conversations';
const TYPING_PAUSE = 2500;

const messagesPath = (conversationId) => `${CONVERSATIONS}/${conversationId}/messages`;

// Conversations and messages, kept current by the live connection.
// `selected` is the conversation on the screen: only its messages count as read.
export const useMessages = (userId) => {
  const client = useQueryClient();
  const [selected, setSelected] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const typingSentAt = useRef(0);

  const conversations = useApi(CONVERSATIONS);
  const messages = useApi(messagesPath(selected), { enabled: selected !== null });
  const list = conversations.data?.conversations || [];
  const unreadHere = Number(list.find((item) => item.conversation_id === selected)?.unread_count || 0);

  const updateMessages = useCallback((conversationId, change) => {
    client.setQueryData([messagesPath(conversationId)], (data) => data && { ...data, messages: change(data.messages) });
  }, [client]);

  const addMessage = useCallback((message) => {
    updateMessages(message.conversation_id, (items) =>
      items.some((item) => item.message_id === message.message_id) ? items : [...items, message]);
    return refresh(client, CONVERSATIONS);
  }, [client, updateMessages]);

  const removeMessage = useCallback((conversationId, messageId) => {
    updateMessages(conversationId, (items) => items.filter((item) => item.message_id !== messageId));
    return refresh(client, CONVERSATIONS);
  }, [client, updateMessages]);

  useEffect(() => {
    let typingTimer;
    const stop = onLive({
      receive_message: (message) => {
        if (message.conversation_id === selected && message.sender_id !== userId) setIsTyping(false);
        addMessage(message);
      },
      message_deleted: ({ conversation_id: conversationId, message_id: messageId }) => removeMessage(conversationId, messageId),
      user_typing: ({ conversation_id: conversationId, typing }) => {
        if (conversationId !== selected) return;
        clearTimeout(typingTimer);
        setIsTyping(typing);
        if (typing) typingTimer = setTimeout(() => setIsTyping(false), TYPING_PAUSE * 2);
      },
      // Catch up on anything sent while the connection was down
      connect: () => refresh(client, CONVERSATIONS, ...(selected === null ? [] : [messagesPath(selected)])),
    });
    return () => {
      stop();
      clearTimeout(typingTimer);
      setIsTyping(false);
    };
  }, [client, selected, userId, addMessage, removeMessage]);

  useEffect(() => {
    if (selected === null || unreadHere === 0) return;
    api.put(`${CONVERSATIONS}/${selected}/read`, {})
      .then(() => refresh(client, CONVERSATIONS))
      .catch((error) => console.error('Could not mark messages as read:', error));
  }, [client, selected, unreadHere]);

  const send = async (content) => {
    const response = await api.post(messagesPath(selected), { content });
    typingSentAt.current = 0;
    await addMessage(response.data.data);
  };

  const remove = async (messageId) => {
    await api.delete(`/message/messages/${messageId}`);
    await removeMessage(selected, messageId);
  };

  const notifyTyping = () => {
    if (Date.now() - typingSentAt.current < TYPING_PAUSE) return;
    typingSentAt.current = Date.now();
    getSocket().emit('typing', { conversation_id: selected, typing: true });
  };

  return {
    conversations,
    messages,
    selected,
    open: setSelected,
    isTyping,
    unread: list.reduce((total, item) => total + Number(item.unread_count), 0),
    send,
    remove,
    notifyTyping,
  };
};
