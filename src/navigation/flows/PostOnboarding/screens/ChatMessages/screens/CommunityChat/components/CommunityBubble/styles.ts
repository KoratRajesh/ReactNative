import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

import { StyleSheet } from 'react-native';

const CARD_BORDER = borderWidths['normal'];
const CARD_RADIUS = 16;
const BORDER_COLOR = colors.greenShades.greenDull2;
const styles = StyleSheet.create({
  bubbleWrapper: {
    flexDirection: 'row',
  },
  leftMessageArrow: {
    alignSelf: 'flex-start',
    borderLeftColor: colors.common.transparent,
    borderLeftWidth: 10,
    borderRightColor: colors.common.black,
    borderTopColor: colors.common.white,
    borderTopWidth: 10,
    bottom: 10,
    height: 0,
    right: 10,
    width: 0,
  },
  otherUserWrapper: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: BORDER_COLOR,
    borderTopLeftRadius: 0,
  },
  selfTooltipWrapper: { right: -dimensions[2] - CARD_BORDER },
  selfWrapper: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderTopRightRadius: 0,
  },
  tooltipContainer: {
    zIndex: 4,
  },
  userImage: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: dimensions[4],
    left: -4,
    top: -4,
  },
  usernameContainer: {
    alignContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  verifyIcon: { aspectRatio: 1, height: dimensions[2.5] },
  wrapper: {
    borderColor: colors.typography.tDisabled,
    borderRadius: CARD_RADIUS,
    borderWidth: CARD_BORDER,
    maxWidth: gridSystem.screenGrid.getWidthByColumns(5),
    minWidth: 64,
    padding: 4,
  },
});

export default styles;
