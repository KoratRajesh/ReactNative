import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  chip: {
    backgroundColor: colors.common.white,
    borderColor: colors.semantics.cinnamonRed,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    padding: dimensions[1.5],
  },
  chipText: {
    color: colors.semantics.cinnamonRed,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
    justifyContent: 'center',
    rowGap: dimensions[3],
  },
  title: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  wrapper: {
    backgroundColor: colors.background.white,
    borderRadius: 16,
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
