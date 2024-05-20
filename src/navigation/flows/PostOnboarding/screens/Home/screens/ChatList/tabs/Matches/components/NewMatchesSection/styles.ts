import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';
const styles = StyleSheet.create({
  heading: { color: colors.typography.vampireBlack },
  headingWrapper: { gap: dimensions[1], paddingHorizontal: 20 },
  list: { gap: dimensions[5], paddingLeft: 20, paddingRight: 20 },
  listWrapper: {
    alignItems: 'flex-start',
    backgroundColor: colors.background.arcticBlue,
    borderRadius: 16,
    width: '100%',
  },
  subHeading: { color: colors.typography.onyx },
  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  wrapper: { flex: 1, gap: dimensions[5] },
});

export default styles;
