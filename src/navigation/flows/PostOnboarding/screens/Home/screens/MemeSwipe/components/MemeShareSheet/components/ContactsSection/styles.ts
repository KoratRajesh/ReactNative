import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  dummySearchBar: {
    alignItems: 'center',
    backgroundColor: colors.titanPurple,
    borderRadius: borderRadii['xl'],
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
  dummySearchBarText: { color: colors.philippineGray },
  footerWrapper: {
    gap: dimensions[5],
    marginTop: dimensions[4],
    paddingBottom: dimensions[4],
  },
  headerWrapper: {
    gap: dimensions[4],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  listWrapper: {
    gap: dimensions[3],
    paddingBottom: dimensions[22],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[5],
  },
});

export default styles;
