import { useEffect } from 'react';
import { FlatList } from 'react-native';
import { useHeaderHeight } from '@react-navigation/elements';
import { KeyboardSpace, QueryView, Text, useNotify, useStyles } from '../components/ui';
import Bubble from '../features/messages/Bubble';
import { useChat } from '../features/messages/ChatContext';
import MessageForm from '../features/messages/MessageForm';
import { nameOf } from '../features/messages/names';
import { useAuth } from '../lib/AuthContext';
import { errorMessage } from '../lib/format';

const createStyles = (colors) => ({
  screen: { flex: 1, backgroundColor: colors.page },
  list: { flex: 1 },
  messages: { flexGrow: 1, gap: 10, padding: 16 },
});

const ConversationScreen = ({ route }) => {
  const styles = useStyles(createStyles);
  const { user } = useAuth();
  const { notify, confirm } = useNotify();
  const { open, conversations, messages, isTyping, send, remove, notifyTyping } = useChat();
  const { id } = route.params;
  const conversation = conversations.data?.conversations.find((item) => item.conversation_id === id);

  useEffect(() => {
    open(id);
    return () => open(null);
  }, [open, id]);

  const askToRemove = async (messageId) => {
    if (!(await confirm({ title: 'Delete this message?', message: 'It disappears for both of you.', action: 'Delete', danger: true }))) return;
    try {
      await remove(messageId);
    } catch (error) {
      notify(errorMessage(error, 'The message was not deleted. Please try again.'), 'bad');
    }
  };

  return (
    <KeyboardSpace style={styles.screen} keyboardVerticalOffset={useHeaderHeight()}>
      <QueryView query={messages} select={(data) => data.messages}>
        {(items) => (
          // Upside down, so it opens at the newest message and stays there
          <FlatList
            inverted style={styles.list} contentContainerStyle={styles.messages} keyboardShouldPersistTaps="handled"
            data={[...items].reverse()} keyExtractor={(message) => String(message.message_id)}
            ListHeaderComponent={isTyping ? <Text variant="small" accessibilityLiveRegion="polite">{nameOf(conversation)} is typing…</Text> : null}
            renderItem={({ item }) => <Bubble message={item} isMine={item.sender_id === user.user_id} onDelete={() => askToRemove(item.message_id)} />}
          />
        )}
      </QueryView>
      <MessageForm onSend={send} onTyping={notifyTyping} />
    </KeyboardSpace>
  );
};

export default ConversationScreen;
