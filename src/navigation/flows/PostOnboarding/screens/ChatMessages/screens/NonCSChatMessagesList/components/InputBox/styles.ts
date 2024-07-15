import { Dimensions, StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem, stroke } from '@foundation';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.monoVariants.chillGrey_2,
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
  shadowWrapper: {
    elevation: 25,
    shadowColor: colors.common.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    width: Dimensions.get('screen').width,
  },
  wrapper: {
    // backgroundColor: colors.background.arcticBlue,
    backgroundColor: colors.red,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: 8,
  },
});

export default styles;
