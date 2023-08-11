import { dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cancelReasons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[2],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  cardWrapper: {
    gap: dimensions[6],
  },
  catGif: {
    aspectRatio: 3 / 2,
    width: '100%',
  },
  headerTextView: {
    flexDirection: 'column',
    gap: dimensions[2],
  },
  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[6],
  },
});

export default styles;
