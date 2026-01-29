import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrap: {
    backgroundColor: colors.background.arcticBlue,
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  contentContainer: { gap: dimensions[3], paddingVertical: dimensions[3] },
  filtersWrap: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  resetButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 'auto',
  },
  resetButtonText: {
    color: colors.typography.blueDisabled,
  },
  scrollView: { marginHorizontal: dimensions[4] },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
