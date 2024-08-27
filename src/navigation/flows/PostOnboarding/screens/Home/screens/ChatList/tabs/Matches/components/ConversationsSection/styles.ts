import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  footerWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: dimensions[1],
    paddingBottom: 50,
  },
  heading: { color: colors.typography.vampireBlack, paddingLeft: 20 },
  tileWrapper: { paddingLeft: 20, width: '100%' },
  wrapper: { gap: dimensions[1] },
});

export default styles;
