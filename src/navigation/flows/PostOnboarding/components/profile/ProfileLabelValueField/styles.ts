import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: { gap: dimensions[1] },
  iconWrapper: { paddingTop: dimensions[0.5] },
  subTitle: { color: colors._newColors.typography.onyx },
  title: { color: colors._newColors.typography.vampireBlack },
  wrapper: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
});

export default styles;
