import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors._newColors.common.white,
    bottom: 0,
    left: 0,
    minHeight: dimensions[13],
    paddingBottom: dimensions[8],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[3],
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
    marginTop: dimensions[3],
  },
  professionWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
});

export { styles };
