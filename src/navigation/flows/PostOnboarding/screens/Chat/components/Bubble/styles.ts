import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const CARD_BORDER = borderWidths['thin'];
const CARD_RADIUS = borderRadii['md'];
const CARD_PADDING = dimensions[2];

const styles = StyleSheet.create({
  contentWrapper: { gap: dimensions[2] },
  media: {
    aspectRatio: 1 / 1,
    borderRadius: CARD_RADIUS - CARD_PADDING,
    width: '100%',
  },
  otherUserTooltipWrapper: { left: -dimensions[2] - CARD_BORDER },
  otherUserWrapper: { backgroundColor: colors.tidalGreen },
  selfTooltipWrapper: { right: -dimensions[2] - CARD_BORDER },
  selfWrapper: { backgroundColor: colors.white },
  text: { color: colors.vampireBlack },
  textOnlyWrapper: { paddingHorizontal: dimensions[3] },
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
    borderColor: colors.onyx,
    borderRadius: CARD_RADIUS,
    borderWidth: CARD_BORDER,
    maxWidth:
      gridSystem.screenGrid.getWidthByColumns(6) -
      gridSystem.screenGrid.getWidthByColumns(2),
    padding: CARD_PADDING,
  },
});

export default styles;
