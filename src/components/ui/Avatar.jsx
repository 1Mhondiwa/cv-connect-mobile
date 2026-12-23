import { useState } from 'react';
import { Image, View } from 'react-native';
import { fileUrl } from '../../lib/format';
import Text from './Text';
import { FONTS, useStyles } from './theme';

const createStyles = (colors) => ({
  avatar: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentSoft },
  initials: { fontFamily: FONTS.semibold, color: colors.accentText },
});

const initialsOf = (name) =>
  (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

// The person's picture, or their initials when there is none
const Avatar = ({ name, src, size = 44 }) => {
  const styles = useStyles(createStyles);
  const [failedSrc, setFailedSrc] = useState(null);
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (src && src !== failedSrc) {
    return <Image source={{ uri: fileUrl(src) }} style={[styles.avatar, shape]} onError={() => setFailedSrc(src)} accessible={false} />;
  }
  return (
    <View style={[styles.avatar, shape]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Text style={[styles.initials, { fontSize: size * 0.36, lineHeight: size * 0.5 }]}>{initialsOf(name)}</Text>
    </View>
  );
};

export default Avatar;
