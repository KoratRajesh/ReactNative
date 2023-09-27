import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  footerWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: dimensions[1],
  },
  heading: { color: colors.vampireBlack },
  tileWrapper: { width: '100%' },
  wrapper: { gap: dimensions[1], paddingHorizontal: dimensions[4] },
});

export default styles;
