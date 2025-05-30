import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  emptyStateInfoWrap: {
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
  },
  emptyStateInsideWrap: {
    flexDirection: 'row',
  },
  emptyStateLottie: {
    alignSelf: 'center',
    height: 104,
    width: 72,
  },
  emptyStateWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.sm,
  },
  seeWhat: {
    color: colors.typography.onyx,
  },
  swipeToRevelButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    paddingVertical: dimensions[3],
  },
  swipeToRevelText: {
    color: colors.primary.yaleBlue,
  },
});

export default styles;
