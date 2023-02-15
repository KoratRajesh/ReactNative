import { StyleSheet } from 'react-native';
import { dimensions, gridSystem } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  background: { ...StyleSheet.absoluteFillObject },
  rightIconsWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    position: 'relative',
  },
  wrapper: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'relative',
    zIndex: 1,
  },
});

export default styles;
