import { StyleSheet } from 'react-native';

import {
  borderRadii,
  colors,
  dimensions,
  gridSystem,
  stroke,
} from '@foundation';

const styles = StyleSheet.create({
  detailWrapper: { marginBottom: dimensions[7] },
  divider: {
    backgroundColor: colors._newColors.divider.dividerWhiteDiv,
    height: stroke['md'],
    width: '100%',
  },
  formWrapper: {
    gap: dimensions[7],
    paddingBottom: dimensions[10],
    paddingTop: dimensions[5],
  },
  modalWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    gap: dimensions[5],

    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },

  primaryDetailsWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii['sm'],
    flex: 1,
    gap: dimensions[0],
    paddingHorizontal: dimensions[3],
  },
  scrollIndicatorWrapper: {
    position: 'absolute',
    right: dimensions[3],
    top: dimensions[3],
  },
  sectionDivider: {
    backgroundColor: colors._newColors.divider.dividerBlueDiv,
    height: stroke['md'],
    marginTop: 8,
    width: '100%',
  },
  tipWrapper: {
    bottom: -dimensions[3.5],
    left: 16,
    position: 'absolute',
  },
  toolTipTextWrapper: {
    backgroundColor: colors._newColors.common.black,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tooltipWrapper: { width: 250 },
  wrapper: {
    backgroundColor: colors._newColors.common.transparent,

    flex: 1,
    overflow: 'hidden',
  },
});

export default styles;
