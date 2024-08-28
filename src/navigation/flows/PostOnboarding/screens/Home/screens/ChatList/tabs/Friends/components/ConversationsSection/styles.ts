import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  footerWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: dimensions[1],
  },
  heading: { color: colors.typography.vampireBlack },
  tileWrapper: { paddingLeft: 20, width: '100%' },
  wrapper: { gap: dimensions[1], paddingLeft: dimensions[5] },
});

export default styles;
