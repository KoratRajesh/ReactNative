import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  chipContainer: {
    marginRight: 8,
  },
  chipWrap: {
    alignItems: 'center',
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  contentContainerStyle: {
    alignItems: 'center',
    paddingHorizontal: dimensions[3],
  },
  deSelectedChipWrap: {
    backgroundColor: colors.common.transparent,
    borderColor: colors.common.transparent,
    borderWidth: 0,
  },
  icon: {
    height: 16,
    width: 16,
  },
  selectedChipWrap: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.greenDull2,
    borderWidth: 1.2,
  },
  wrapper: {
    height: dimensions[9],
    width: '100%',
  },
});

export default styles;
