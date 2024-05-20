import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem, stroke } from '@foundation';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors._newColors.monoVariants.chillGrey_2,
    height: stroke['sm'],
    width: '100%',
  },
  imageIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[5],
  },
  imageIconWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[1],
  },
  replyAndDividerWrapper: { gap: dimensions[3] },
  wrapper: { paddingHorizontal: gridSystem.screenGrid.horizontalPadding },
});

export default styles;
