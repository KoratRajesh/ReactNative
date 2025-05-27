import { borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  aiInfoText: {
    alignItems: 'center',
    bottom: 80,
    flexDirection: 'row',
    gap: 8,
    left: 20,
    position: 'absolute',
    right: 20,
  },
  bullet: {
    color: colors.typography.onyx,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 20,
    paddingLeft: 20,
    paddingRight: 12,
  },
  suggestionText: {
    color: colors.typography.onyx,
  },
  suggestionTextWrap: {
    paddingTop: 8,
  },
  textAreaContainer: {
    zIndex: 3,
  },

  textAreaWrap: {
    gap: 16,
    paddingHorizontal: 20,
  },
  tipWrapper: { bottom: 22, position: 'absolute', right: 10 },
  tipsIcon: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  toolTipTextWrapper: {
    backgroundColor: colors.common.black,
    borderRadius: borderRadii['full'],
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tooltipText: { color: colors.primary.blueShadesBlue_8 },
  tooltipWrapper: { position: 'absolute', right: 8, top: 156, zIndex: 4 },
  wrapper: {
    flex: 1,
    paddingTop: dimensions[30],
  },
});

export default styles;
