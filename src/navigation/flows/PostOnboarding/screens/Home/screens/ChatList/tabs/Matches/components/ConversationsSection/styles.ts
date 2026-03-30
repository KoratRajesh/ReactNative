import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  footerWrapper: {
    paddingBottom: dimensions[12],
    paddingTop: dimensions[2],
  },
  heading: { color: colors.typography.vampireBlack },
  recentIcon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  seeAllButton: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    padding: dimensions[1],
  },
  seeAllText: {
    color: colors.primary.yaleBlue,
  },
  tileWrapper: { paddingLeft: 20, width: '100%' },
  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: dimensions[5],
  },
  wrapper: { gap: dimensions[1], marginTop: dimensions[3] },
});

export default styles;
