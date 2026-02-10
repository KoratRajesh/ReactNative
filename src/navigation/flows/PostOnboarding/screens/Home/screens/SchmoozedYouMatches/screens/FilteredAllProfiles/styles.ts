import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrap: {
    backgroundColor: colors.background.arcticBlue,
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  contentContainer: { gap: dimensions[3], paddingVertical: dimensions[3] },
  contentContainerStyle: { paddingBottom: dimensions[12] },
  filtersWrap: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  scrollView: { marginHorizontal: dimensions[4] },
  sectionContainer: {
    flexDirection: 'row',
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
