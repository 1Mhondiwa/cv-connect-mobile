import { Pressable, StyleSheet } from 'react-native';
import { Icon } from '../../components/ui';

const CallButton = ({ icon, label, isOff = false, isDanger = false, disabled = false, onPress }) => (
  <Pressable
    accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={[styles.button, isOff && styles.off, isDanger && styles.danger, disabled && styles.disabled]}
  >
    <Icon name={icon} size={24} color={isOff ? '#111827' : '#ffffff'} />
  </Pressable>
);

const styles = StyleSheet.create({
  button: { width: 58, height: 58, alignItems: 'center', justifyContent: 'center', borderRadius: 29, backgroundColor: '#2c313a' },
  off: { backgroundColor: '#ffffff' },
  danger: { backgroundColor: '#dc2626', transform: [{ rotate: '135deg' }] },
  disabled: { opacity: 0.4 },
});

export default CallButton;
