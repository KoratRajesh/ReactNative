import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  optionWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
    paddingVertical: dimensions[3],
  },
  pinWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  removeOption: {
    color: colors.semantics.cinnamonRed,
    flex: 1,
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderRadius: 16,
    paddingHorizontal: 12,
  },
});

export default styles;
