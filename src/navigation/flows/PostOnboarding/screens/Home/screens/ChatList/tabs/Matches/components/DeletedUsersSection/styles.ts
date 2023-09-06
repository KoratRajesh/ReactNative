import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  footerWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: dimensions[1],
  },
  heading: { color: colors.vampireBlack },
  tileWrapper: { width: '100%' },
  wrapper: {
    gap: dimensions[1],
    paddingBottom: 64,
  },
});

export default styles;
