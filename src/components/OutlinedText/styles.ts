import { Platform, StyleSheet } from 'react-native';

import { colors } from '@foundation';

const styles = StyleSheet.create({
  content: { zIndex: Platform.select({ android: 1, web: 1 }) },
  contentColorStyles: { color: colors.white },
  outline: {
    position: 'absolute',
    zIndex: Platform.select({ android: 0, ios: -1 }),
  },
  wrapper: { position: 'relative' },
});

export default styles;
