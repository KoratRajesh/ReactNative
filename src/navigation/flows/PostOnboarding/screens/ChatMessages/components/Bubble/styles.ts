import { StyleSheet } from 'react-native';

import { borderWidths, colors, dimensions, gridSystem } from '@foundation';

const CARD_BORDER = borderWidths['thin'];
const CARD_RADIUS = 16;
const CARD_PADDING = dimensions[2];
const BORDER_COLOR = '#80a60f';
const styles = StyleSheet.create({
  otherUserTooltipWrapper: { left: -dimensions[2] - CARD_BORDER },
  otherUserWrapper: {
    backgroundColor: colors._newColors.background.tidalGreen,
    borderColor: BORDER_COLOR,
  },
  selfTooltipWrapper: { right: -dimensions[2] - CARD_BORDER },
  selfWrapper: { backgroundColor: colors._newColors.common.white },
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
    borderColor: colors._newColors.typography.tDisabled,
    borderRadius: CARD_RADIUS,
    borderWidth: CARD_BORDER,
    maxWidth:
      gridSystem.screenGrid.getWidthByColumns(6) -
      gridSystem.screenGrid.getWidthByColumns(2),
    minWidth: 64,
    paddingBottom: 8,
    paddingHorizontal: CARD_PADDING,
    paddingTop: CARD_PADDING,
  },
});

export default styles;
