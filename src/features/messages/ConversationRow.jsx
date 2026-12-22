import { Pressable, View } from 'react-native';
import { Avatar, Fill, FONTS, Row, Text, useStyles } from '../../components/ui';
import { formatDay } from '../../lib/format';
import { nameOf } from './names';

const createStyles = (colors) => ({
  row: { padding: 14, borderRadius: 14, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  unread: { minWidth: 24, paddingHorizontal: 7, borderRadius: 99, backgroundColor: colors.badFill },
  unreadText: { fontFamily: FONTS.semibold, fontSize: 12, lineHeight: 24, textAlign: 'center', color: '#ffffff' },
});

const ConversationRow = ({ conversation, onPress }) => {
  const styles = useStyles(createStyles);
  const unread = Number(conversation.unread_count);
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.row}>
      <Row gap={12} wrap={false}>
        <Avatar name={nameOf(conversation)} />
        <Fill>
          <Text variant="strong">{nameOf(conversation)}</Text>
          <Text variant="small" numberOfLines={1}>{conversation.last_message || 'No messages yet'}</Text>
        </Fill>
        {unread > 0
          ? <View style={styles.unread} accessibilityLabel={`${unread} unread`}><Text style={styles.unreadText}>{unread}</Text></View>
          : <Text variant="small">{conversation.last_message_time ? formatDay(conversation.last_message_time) : ''}</Text>}
      </Row>
    </Pressable>
  );
};

export default ConversationRow;
