import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  footerWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: dimensions[1],
    paddingBottom: 50,
  },
  heading: { color: colors._newColors.typography.vampireBlack },
  tileWrapper: { width: '100%' },
  wrapper: { gap: dimensions[3], paddingLeft: 20 },
});

export default styles;
