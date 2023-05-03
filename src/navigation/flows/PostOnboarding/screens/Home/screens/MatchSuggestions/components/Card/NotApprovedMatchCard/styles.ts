import { Platform, StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
  outerShadows,
} from '@foundation';

import { convertBase100ToHex } from '@utils';

const CARD_RADIUS = borderRadii['lg'];
const CARD_WIDTH = borderWidths['thicker'];

const styles = StyleSheet.create({
  contentWrapper: {
    alignItems: 'center',
    gap: dimensions[6],
    width: '100%',
  },
  description: {
    color: colors.white,
    textAlign: 'center',
  },
  descriptionWrapper: {
    alignItems: 'center',
    gap: dimensions[6],
  },
  image: {
    aspectRatio: 140 / 180,
    height: dimensions[48],
  },
  title: {
    color: colors.white,
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.white,
    borderRadius: CARD_RADIUS,
    borderWidth: CARD_WIDTH,
    flex: 1,
    gap: dimensions[11],
    justifyContent: 'center',
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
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
});

export default styles;
