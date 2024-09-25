import { Dimensions, StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem, stroke } from '@foundation';
const styles = StyleSheet.create({
  buttonWrapper: { marginLeft: 'auto' },
  divider: {
    backgroundColor: colors.monoVariants.chillGrey_2,
    height: stroke['sm'],
    width: '100%',
  },
  imageIconWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[1],
  },
  replyAndDividerWrapper: { gap: dimensions[3] },
  shadowWrapper: {
    elevation: 25,
    shadowColor: colors.common.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    width: Dimensions.get('screen').width,
  },
  wrapper: {
    backgroundColor: colors.background.arcticBlue,
    flexDirection: 'column',
    gap: 16,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[3],
  },
});

export default styles;
