import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors._newColors.common.white,
    bottom: 0,
    left: 0,
    minHeight: dimensions[13],
    paddingBottom: 32,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: 16,
    position: 'absolute',
    right: 0,
  },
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
