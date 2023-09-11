import { Platform, StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, outerShadows } from '@foundation';

import { convertBase100ToHex } from '@utils';

const CARD_RADIUS = borderRadii['lg'];

const styles = StyleSheet.create({
  blockingView: {
    backgroundColor: colors.transparent,
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  floatingButton: {
    borderRadius: dimensions[3],
    bottom: dimensions[7],
    height: dimensions[15],
    justifyContent: 'center',
    position: 'absolute',
    right: 0,
  },
  floatingButtonIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[8],
  },
  gradientFooter: {
    backgroundColor: colors.red,
    borderBottomLeftRadius: CARD_RADIUS,
    borderBottomRightRadius: CARD_RADIUS,
    bottom: 0,
    height: dimensions[7],
    left: 0,
    position: 'absolute',
    right: 0,
  },
  linearGradient: {
    alignItems: 'center',
    borderRadius: dimensions[3],
    flex: 1,
    justifyContent: 'center',
  },
  scrollIndicatorWrapper: {
    position: 'absolute',
    right: dimensions[3],
    top: dimensions[6],
  },
  shadowWrapper: {
    ...Platform.select({
      android: {
        elevation: 5,
        overflow: 'hidden',
        shadowColor: colors.black,
      },
      ios: {
        shadowColor: colors.black + convertBase100ToHex(32),
        shadowOffset: {
          height: outerShadows.popUpCards.y,
          width: outerShadows.popUpCards.x,
        },
        shadowOpacity: 1,
      },
    }),
  },
  wrapper: {
    borderColor: colors.philippineGray,
    flex: 1,
  },
});

export default styles;
