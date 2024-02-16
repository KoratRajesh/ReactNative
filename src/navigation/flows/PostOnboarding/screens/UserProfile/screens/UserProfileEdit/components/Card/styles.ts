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
    backgroundColor: colors.divider2,
    height: stroke['md'],
    width: '100%',
  },
  formWrapper: {
    gap: dimensions[7],
    paddingBottom: dimensions[10],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[5],
  },
  modalWrapper: {
    alignItems: 'center',
    backgroundColor: colors.white,
    gap: dimensions[5],

    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },

  primaryDetailsWrapper: {
    backgroundColor: colors.white,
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
    backgroundColor: colors.divider1,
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
    backgroundColor: colors.black,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tooltipWrapper: { width: 250 },
  wrapper: {
    backgroundColor: colors.transparent,

    flex: 1,
    overflow: 'hidden',
  },
});

export default styles;
