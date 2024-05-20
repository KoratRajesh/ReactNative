import { Platform, StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  outerShadows,
} from '@foundation';

const CARD_BORDER_WIDTH = borderWidths.thicker;
const CARD_RADIUS = borderRadii.lg;

const styles = StyleSheet.create({
  contentWrapper: {
    borderRadius: CARD_RADIUS - CARD_BORDER_WIDTH,
    flex: 1,
    gap: dimensions[0.5],
    overflow: 'hidden',
  },
  wrapper: {
    backgroundColor: colors._newColors.common.white,
    borderColor: colors._newColors.common.white,
    borderRadius: CARD_RADIUS,
    borderWidth: CARD_BORDER_WIDTH,
    height: '100%',
    width: '100%',
    ...Platform.select({
      ios: {
        shadowColor: colors._newColors.common.black + '35', // Color + Opacity in hexadecimal
        shadowOffset: {
          height: outerShadows.popUpCards.y,
          width: 0,
        },
        shadowOpacity: 1,
        shadowRadius: 4,
      },
      android: {
        shadowColor: colors._newColors.common.black,
        elevation: 4,
        shadowOffset: {
          height: outerShadows.popUpCards.y,
          width: 0,
        },
      },
    }),
  },
});

export default styles;
