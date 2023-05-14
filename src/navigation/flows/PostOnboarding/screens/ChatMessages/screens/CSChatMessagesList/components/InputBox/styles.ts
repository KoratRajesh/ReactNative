import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem, stroke } from '@foundation';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.chillGrey2,
    height: stroke['sm'],
    width: '100%',
  },
  imageIconWrapper: {
    justifyContent: 'center',
    paddingHorizontal: dimensions[1],
  },
  replyAndDividerWrapper: { gap: dimensions[3] },
  wrapper: { paddingHorizontal: gridSystem.screenGrid.horizontalPadding },
});

export default styles;
