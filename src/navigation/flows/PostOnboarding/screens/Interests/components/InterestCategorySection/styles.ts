import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  categorySection: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.sm,
    overflow: 'hidden',
  },
  categoryTitle: {
    backgroundColor: colors.common.white,
    color: colors.typography.vampireBlack,
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  chip: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    padding: dimensions[2],
  },
  chipAddCustom: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.primary.blueShadesBlue_4,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: dimensions[1],
    padding: dimensions[2],
  },
  chipAddCustomText: {
    color: colors.primary.blueShadesBlue_4,
  },
  chipSelected: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.greenDull1,
  },
  chipText: {
    color: colors.typography.onyx,
  },
  chipTextSelected: {
    color: colors.typography.vampireBlack,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
    padding: dimensions[3],
    rowGap: dimensions[3],
  },
});

export default styles;
