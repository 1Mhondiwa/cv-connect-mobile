import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from './theme';

const Icon = ({ name, size = 20, color }) => {
  const colors = useTheme();
  return <Ionicons name={name} size={size} color={color || colors.accentText} accessibilityElementsHidden importantForAccessibility="no" />;
};

export default Icon;
