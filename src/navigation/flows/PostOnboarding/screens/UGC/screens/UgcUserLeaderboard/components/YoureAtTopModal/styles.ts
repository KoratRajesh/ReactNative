import { colors, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

// const HEADER_BG = '#093858';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: stroke['md'],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
