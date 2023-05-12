import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  description: {
    color: colors.onyx,
    textAlign: 'center',
  },
  header: {
    alignItems: 'center',
    gap: dimensions[3],
    marginBottom: dimensions[4],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[3],
  },
  icon: {
    aspectRatio: 1,
    width: dimensions[4],
  },
  sectionsContainer: { gap: dimensions[8] },
  title: {
    alignSelf: 'center',
    color: colors.trexPurple,
  },
  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  wrapper: {
    gap: dimensions[8],
    paddingBottom: dimensions[13],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[3],
  },
});

export default styles;
