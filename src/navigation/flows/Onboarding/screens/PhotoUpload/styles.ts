import { colors, dimensions, gridSystem } from '@foundation';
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
  innerWrapper: {
    // backgroundColor: colors.red,
    flexDirection: 'column',
    gap: dimensions[6],
  },
  metaText: {
    gap: dimensions[2],
  },
  tagline: {
    alignItems: 'center',
    backgroundColor: colors.paleBlue,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[3],
  },
  taglineImage: {
    height: dimensions[7],
    width: dimensions[7],
  },
  text: {
    color: colors.onyx,
  },
});

export { styles };
