import { Modal, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from './Button';
import { Fill, Row } from './Layout';
import { KeyboardSpace } from './Screen';
import Text from './Text';
import { useStyles } from './theme';

const createStyles = (colors) => ({
  sheet: { flex: 1, backgroundColor: colors.page },
  header: { padding: 16, borderBottomWidth: 1, borderBottomColor: colors.line, backgroundColor: colors.surface },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: 16, padding: 16, paddingBottom: 40 },
});

// Opens over the current screen, for details and forms
const Sheet = ({ title, onClose, children }) => {
  const styles = useStyles(createStyles);
  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={styles.sheet} edges={['top', 'bottom', 'left', 'right']}>
        <KeyboardSpace style={{ flex: 1 }}>
          <Row spread wrap={false} style={styles.header}>
            <Fill><Text variant="heading">{title}</Text></Fill>
            <Button variant="quiet" icon="close" label="Close" onPress={onClose} />
          </Row>
          {/* New content starts at the top */}
          <ScrollView key={title} keyboardShouldPersistTaps="handled"><View style={styles.content}>{children}</View></ScrollView>
        </KeyboardSpace>
      </SafeAreaView>
    </Modal>
  );
};

export default Sheet;
