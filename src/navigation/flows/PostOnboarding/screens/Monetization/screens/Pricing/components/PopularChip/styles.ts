import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  goldenStar: { aspectRatio: 1, height: dimensions[3] },

  popularChip: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.black,
    borderRadius: 5,
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: 4,
    paddingVertical: 2,
    zIndex: 2,
  },
});

export default styles;
