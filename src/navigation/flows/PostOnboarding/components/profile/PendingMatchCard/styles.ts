import { Platform, StyleSheet } from 'react-native';

import { colors, dimensions, outerShadows } from '@foundation';

import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  blockingView: {
    backgroundColor: colors._newColors.common.transparent,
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
        shadowColor: colors._newColors.common.black,
      },
      ios: {
        shadowColor: colors._newColors.common.black + convertBase100ToHex(32),
        shadowOffset: {
          height: outerShadows.popUpCards.y,
          width: outerShadows.popUpCards.x,
        },
        shadowOpacity: 1,
      },
    }),
  },
  wrapper: {
    borderColor: colors._newColors.typography.tDisabled,
    flex: 1,
  },
});

export default styles;
