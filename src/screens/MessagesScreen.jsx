import { EmptyState, QueryView, Screen, Stack } from '../components/ui';
import { useChat } from '../features/messages/ChatContext';
import ConversationRow from '../features/messages/ConversationRow';
import { titleOf } from '../features/messages/names';

const MessagesScreen = ({ navigation }) => {
  const { conversations } = useChat();
  return (
    <Screen>
      <QueryView query={conversations} select={(data) => data.conversations} empty={<EmptyState icon="chatbubbles-outline" title="No conversations yet">They appear here once a company and a freelancer start talking.</EmptyState>}>
        {(items) => (
          <Stack gap={10}>
            {items.map((item) => (
              <ConversationRow key={item.conversation_id} conversation={item} onPress={() => navigation.navigate('Conversation', { id: item.conversation_id, title: titleOf(item) })} />
            ))}
          </Stack>
        )}
      </QueryView>
    </Screen>
  );
};

export default MessagesScreen;
