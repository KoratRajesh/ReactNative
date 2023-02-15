import { StyleSheet } from 'react-native';
import { dimensions, gridSystem } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  closeButtonWrapper: { alignItems: 'flex-end' },
  contentContainer: {
    flex: 1,
    gap: dimensions[5],
  },
  contentWrapper: {
    flex: 1,
    gap: dimensions[3],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4.5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
