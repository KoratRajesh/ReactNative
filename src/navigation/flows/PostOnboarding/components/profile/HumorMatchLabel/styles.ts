import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  label: { color: colors.monoVariants.chillGrey_4 },
  percent: { color: colors.common.white },
  smile: {
    aspectRatio: 1 / 1,
    width: dimensions[4],
  },
  wrapper: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
});

export default styles;
