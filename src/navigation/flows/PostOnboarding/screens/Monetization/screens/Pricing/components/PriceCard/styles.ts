import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  goldenStar: { aspectRatio: 1, height: dimensions[3] },
  popularChip: {
    alignItems: 'center',
    backgroundColor: colors.black,
    borderRadius: 5,
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  wrapper: {
    borderRadius: dimensions[2],
    overflow: 'hidden',
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[2],
    paddingTop: dimensions[5],
  },
});

export default styles;
