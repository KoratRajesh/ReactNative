import { borderWidths, colors, dimensions, gridSystem } from '@foundation';

import { StyleSheet } from 'react-native';

const CARD_BORDER = borderWidths['normal'];
const CARD_RADIUS = 16;
// const CARD_PADDING = dimensions[1];
const BORDER_COLOR = '#80a60f';
const styles = StyleSheet.create({
  otherUserTooltipWrapper: { left: -dimensions[2] - CARD_BORDER },
  otherUserWrapper: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: BORDER_COLOR,
  },
  selfTooltipWrapper: { right: -dimensions[2] - CARD_BORDER },
  selfWrapper: { backgroundColor: colors.common.white },
  tooltipContainer: {
    height: '100%',
    justifyContent: 'center',
    maxHeight: dimensions[12],
  },
  tooltipWrapper: {
    bottom: 0,
    justifyContent: 'flex-end',
    position: 'absolute',
    top: 0,
    width: dimensions[2.5],
  },
  wrapper: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: CARD_RADIUS,
    borderWidth: CARD_BORDER,
    maxWidth: gridSystem.screenGrid.getWidthByColumns(5),
    minWidth: 64,
    // paddingBottom: 4,
    // paddingHorizontal: CARD_PADDING,
    // paddingTop: CARD_PADDING,
  },
});

export default styles;
