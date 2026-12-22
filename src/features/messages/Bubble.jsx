import { Pressable } from 'react-native';
import { Text, useStyles } from '../../components/ui';
import { formatDateTime } from '../../lib/format';

const createStyles = (colors) => ({
  bubble: { alignSelf: 'flex-start', maxWidth: '82%', gap: 2, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16, borderBottomLeftRadius: 4, backgroundColor: colors.muted },
  mine: { alignSelf: 'flex-end', borderBottomLeftRadius: 16, borderBottomRightRadius: 4, backgroundColor: colors.accentFill },
  mineText: { color: '#ffffff' },
});

// Holding one of your own messages asks to delete it.
const Bubble = ({ message, isMine, onDelete }) => {
  const styles = useStyles(createStyles);
  const color = isMine && styles.mineText;
  return (
    <Pressable
      disabled={!isMine}
      onLongPress={onDelete}
      accessibilityHint={isMine ? 'Hold to delete' : undefined}
      accessibilityActions={isMine ? [{ name: 'delete', label: 'Delete message' }] : undefined}
      onAccessibilityAction={onDelete}
      style={[styles.bubble, isMine && styles.mine]}
    >
      <Text style={color}>{message.content}</Text>
      <Text variant="small" style={color}>{formatDateTime(message.sent_at)}</Text>
    </Pressable>
  );
};

export default Bubble;
