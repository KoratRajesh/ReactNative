import { dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    width: '100%',
  },
  headingWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  lottie: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: dimensions[10],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
  },
});

export default styles;
