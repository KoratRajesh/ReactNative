import { Platform, StyleSheet } from 'react-native';

import { colors, dimensions, outerShadows } from '@foundation';

import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  blockingView: {
    backgroundColor: colors.common.transparent,
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  bottomSheetContent: {
    alignItems: 'center',
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[3],
  },
  bottomSheetDescription: {
    color: colors.common.black,
    textAlign: 'center',
  },
  bottomSheetTextWrapper: {
    alignItems: 'center',
    gap: dimensions[3],
    justifyContent: 'center',
  },
  floatingButton: {
    borderRadius: dimensions[3],
    bottom: dimensions[7],
    height: dimensions[15],
    justifyContent: 'center',
    position: 'absolute',
    right: 20,
  },
  floatingButtonIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[8],
  },
  linearGradient: {
    alignItems: 'center',
    borderRadius: dimensions[3],
    flex: 1,
    justifyContent: 'center',
  },
  modalIconWrap: {
    height: dimensions[8],
    width: dimensions[8],
  },
  schmoozedYouBadge: {
    aspectRatio: 1 / 1,
    height: dimensions[25],
  },
  scrollIndicatorWrapper: {
    position: 'absolute',
    right: dimensions[1],
    top: dimensions[2.5],
  },
  shadowWrapper: {
    ...Platform.select({
      android: {
        elevation: 5,
        overflow: 'hidden',
        shadowColor: colors.common.black,
      },
      ios: {
        shadowColor: colors.common.black + convertBase100ToHex(32),
        shadowOffset: {
          height: outerShadows.popUpCards.y,
          width: outerShadows.popUpCards.x,
        },
        shadowOpacity: 1,
      },
    }),
  },
  wrapper: {
    borderColor: colors.typography.tDisabled,
    flex: 1,
  },
});

export default styles;
