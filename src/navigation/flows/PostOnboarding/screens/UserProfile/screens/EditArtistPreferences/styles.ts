import { dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    bottom: dimensions[8],
    left: 0,
    paddingHorizontal: dimensions[5],
    position: 'absolute',
    right: 0,
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[6],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
});

export default styles;
