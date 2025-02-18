import { StyleSheet } from 'react-native';

import { dimensions, colors, borderWidths, borderRadii } from '@foundation';

const styles = StyleSheet.create({
  cardWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.common.white,
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths['normal'],
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
    height: dimensions[13],
    paddingHorizontal: dimensions[2],
  },
  chipTitle: {
    color: colors.typography.vampireBlack,
    flex: 1,
  },
  chipWrapper: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['normal'],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  emptyWrapper: {
    flex: 1,
    paddingHorizontal: dimensions[2],
  },
  gif: {
    borderRadius: dimensions[1],
    height: dimensions[5],
    width: dimensions[5],
  },
  leftTooltipIcon: {
    bottom: '100%',
    left: 50,
    position: 'absolute',
    top: -16,
  },
  listLineGap: {
    gap: dimensions[4],
  },
  listWrapper: {
    gap: dimensions[4],
  },
  rightTooltipIcon: {
    bottom: '100%',
    position: 'absolute',
    right: 50,
    top: -16,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: dimensions[4] },
  selectedWrapper: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.divider.dividerBlueDiv,
  },
  text: {
    color: colors.typography.onyx,
  },
  titleWrapper: {
    gap: dimensions[1],
  },
  tooltipWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii['md'],
    elevation: 6,
    gap: dimensions[2],
    marginTop: dimensions[1],
    padding: dimensions[3],
    shadowColor: colors.common.black,
    shadowOffset: {
      height: 2,
      width: 2,
    },
    shadowOpacity: 0.1,
    width: '100%',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[6],
  },
});

export default styles;
