import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  chipsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
  },
  contentWrapper: { gap: dimensions[3] },
  title: { color: colors._newColors.typography.vampireBlack },
});

export default styles;
