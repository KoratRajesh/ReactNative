import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem, stroke } from '@foundation';
const BG_COLOR = '#9FD2F5';
const styles = StyleSheet.create({
  buttonWrapper: { marginLeft: 'auto' },
  divider: {
    backgroundColor: colors._newColors.monoVariants.chillGrey_2,
    height: stroke['sm'],
    width: '100%',
  },
  imageIconWrapper: {
    justifyContent: 'center',
    paddingHorizontal: dimensions[1],
  },
  replyAndDividerWrapper: { gap: dimensions[3] },
  wrapper: {
    backgroundColor: BG_COLOR,
    flexDirection: 'column',
    gap: 16,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[3],
  },
});

export default styles;
