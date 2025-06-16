import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  chipWrapper: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['normal'],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
    paddingVertical: 5,
  },
  crossIcon: {
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[0.5],
  },
  leftTooltipIcon: {
    left: dimensions[18],
  },
  normalSubTopicName: { color: colors.typography.onyx },
  rightTooltipIcon: {
    right: dimensions[18],
  },
  selectedSubTopicName: { color: colors.typography.vampireBlack },
  shadow: {
    elevation: 4,
    shadowColor: colors.common.black + convertBase100ToHex(50),
    shadowOffset: {
      height: 2,
      width: 2,
    },
    shadowOpacity: 0.1,
  },
  subcategoryWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingBottom: dimensions[2],
    paddingHorizontal: dimensions[2],
  },
  tooltipIcon: {
    bottom: '100%',
    position: 'absolute',
    top: -16,
  },
  tooltipInsideWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: dimensions[2],
    paddingTop: dimensions[1],
  },
  tooltipWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['md'],
    borderWidth: borderWidths['normal'],
    gap: dimensions[2],
    marginTop: dimensions[1],
    padding: dimensions[1],
    width: '100%',
  },
});

export default styles;
