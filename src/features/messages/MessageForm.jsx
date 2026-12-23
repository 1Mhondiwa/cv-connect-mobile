import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Field, Fill, Row, useNotify, useStyles } from '../../components/ui';
import { errorMessage } from '../../lib/format';

const createStyles = (colors) => ({ bar: { padding: 12, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.surface } });

const MessageForm = ({ onSend, onTyping }) => {
  const styles = useStyles(createStyles);
  const { bottom } = useSafeAreaInsets();
  const { notify } = useNotify();
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);

  const send = async () => {
    const content = draft.trim();
    if (!content || isSending) return;
    setIsSending(true);
    try {
      await onSend(content);
      setDraft('');
    } catch (error) {
      notify(errorMessage(error, 'Your message was not sent. Please try again.'), 'bad');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <View style={[styles.bar, { paddingBottom: 12 + bottom }]}>
      <Row wrap={false}>
        <Fill>
          <Field
            label="Message" isLabelHidden placeholder="Write a message" maxLength={5000} value={draft} onSubmitEditing={send} submitBehavior="submit"
            onChange={(text) => {
              setDraft(text);
              onTyping();
            }}
          />
        </Fill>
        <View><Button icon="send" label="Send" loading={isSending} disabled={!draft.trim()} onPress={send} /></View>
      </Row>
    </View>
  );
};

export default MessageForm;
