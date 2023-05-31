import { dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    bottom: 24,
    left: 0,
    minHeight: dimensions[13],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'absolute',
    right: 0,
  },
  image: { height: 188, width: 335 },
  innerWrapperStyle: {
    gap: dimensions[10],
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    width: '100%',
  },
});

export { styles };
