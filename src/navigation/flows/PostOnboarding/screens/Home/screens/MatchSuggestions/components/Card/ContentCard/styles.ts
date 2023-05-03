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
const CARD_WIDTH = borderWidths['normal'];

const styles = StyleSheet.create({
  fieldIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[4],
  },
  fieldsWrapper: {
    gap: dimensions[7],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[6],
  },
  floatingButton: {
    bottom: dimensions[4],
    position: 'absolute',
    right: dimensions[4],
  },
  floatingButtonIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[8],
  },
  imageWrapper: {
    borderRadius: CARD_RADIUS - CARD_WIDTH,
    overflow: 'hidden',
  },
  list: { borderRadius: CARD_RADIUS - CARD_WIDTH },
  schmoozedYouTag: {
    left: dimensions[3],
    position: 'absolute',
    top: dimensions[3],
  },
  scrollIndicatorWrapper: {
    position: 'absolute',
    right: dimensions[3],
    top: dimensions[3],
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
    backgroundColor: colors.white,
    borderColor: colors.philippineGray,
    borderRadius: CARD_RADIUS,
    borderWidth: CARD_WIDTH,
    flex: 1,
  },
});

export default styles;
