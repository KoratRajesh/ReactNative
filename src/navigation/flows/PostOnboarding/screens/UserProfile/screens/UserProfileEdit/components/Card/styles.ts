import { StyleSheet } from 'react-native';

import {
  borderRadii,
  colors,
  dimensions,
  gridSystem,
  stroke,
} from '@foundation';

const styles = StyleSheet.create({
  aboutMeText: {
    color: colors.typography.vampireBlack,
  },
  aboutMeWrap: {
    gap: dimensions[5],
  },
  basicDetailsText: {
    color: colors.typography.vampireBlack,
  },
  basicDetailsWrap: {
    gap: dimensions[5],
  },
  detailWrapper: { marginBottom: dimensions[7] },
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: stroke['md'],
    width: '100%',
  },
  formWrapper: {
    gap: dimensions[5],
    paddingBottom: dimensions[24],
    paddingTop: dimensions[3],
  },
  insidewrapper: {
    gap: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
  modalWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    gap: dimensions[5],

    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  primaryDetailsWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii['sm'],
    flex: 1,
    paddingHorizontal: dimensions[3],
  },
  scrollIndicatorWrapper: {
    position: 'absolute',
    right: dimensions[3],
    top: dimensions[3],
  },
  sectionDivider: {
    backgroundColor: colors.divider.dividerBlueDiv,
    height: stroke['md'],
    width: '100%',
  },
  tipWrapper: {
    bottom: -dimensions[3.5],
    left: 16,
    position: 'absolute',
  },
  toolTipTextWrapper: {
    backgroundColor: colors.common.black,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tooltipWrapper: { width: 250 },
  wrapper: {
    backgroundColor: colors.common.transparent,
    flex: 1,
    overflow: 'hidden',
  },
});

export default styles;
