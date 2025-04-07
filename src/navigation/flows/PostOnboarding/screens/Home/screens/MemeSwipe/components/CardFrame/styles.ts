import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const CARD_BORDER_WIDTH = borderWidths.thin;
const CARD_RADIUS = borderRadii.sm;

const styles = StyleSheet.create({
  contentWrapper: {
    borderRadius: CARD_RADIUS - CARD_BORDER_WIDTH,
    flex: 1,
    gap: dimensions[0.5],
    overflow: 'hidden',
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderColor: colors.typography.blueDisabled_2,
    borderRadius: CARD_RADIUS,
    borderWidth: CARD_BORDER_WIDTH,
    height: '100%',
    width: '100%',
  },
});

export default styles;
