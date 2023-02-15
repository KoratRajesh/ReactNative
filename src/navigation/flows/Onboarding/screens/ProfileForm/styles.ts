import { StyleSheet } from 'react-native';
import { dimensions, gridSystem } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[5],
  },
  innerWrapper: {
    flex: 1,
    gap: dimensions[4],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    width: '100%',
  },
  wrapper: {
    flex: 1,
    position: 'relative',
  },
});

export default styles;
