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
  contentWrapper: {
    flex: 1,
    flexDirection: 'column',
    gap: dimensions[7],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  metaText: {
    gap: dimensions[2],
  },
  professionWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
  },
});

export { styles };
