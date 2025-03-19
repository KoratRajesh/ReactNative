import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const CARD_BORDER_WIDTH = borderWidths.thicker;
const CARD_RADIUS = borderRadii['2xs'];

const styles = StyleSheet.create({
  contentWrapper: {
    borderRadius: CARD_RADIUS - CARD_BORDER_WIDTH,
    flex: 1,
    gap: dimensions[0.5],
    overflow: 'hidden',
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: CARD_RADIUS,
    borderWidth: CARD_BORDER_WIDTH,
    height: '100%',
    width: '100%',
  },
});

export default styles;
