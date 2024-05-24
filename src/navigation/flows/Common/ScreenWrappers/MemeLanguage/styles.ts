import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors.common.white,
    bottom: 0,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: 12,
  },
  header: { gap: dimensions[2], marginTop: dimensions[3] },
  headerDescription: { color: colors.typography.onyx },
  headerWrapper: {
    gap: dimensions[6],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  list: {
    gap: dimensions[10],
    paddingBottom: 12,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[8],
    position: 'relative',
  },
});

export default styles;
