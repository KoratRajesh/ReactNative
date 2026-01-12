import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors.common.white,
    bottom: 0,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: 12,
  },
  header: { gap: dimensions[2], marginTop: dimensions[2] },
  headerDescription: { color: colors.typography.typoSecondary },
  headerWrapper: {
    gap: dimensions[5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  list: {
    gap: dimensions[10],
    paddingBottom: 12,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[5],
    position: 'relative',
  },
});

export default styles;
