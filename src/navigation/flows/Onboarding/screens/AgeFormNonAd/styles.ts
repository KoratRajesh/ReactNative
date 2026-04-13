import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomWrapper: {
    backgroundColor: colors.common.white,
    bottom: 0,
    gap: 18,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  buttonContainer: {
    bottom: 0,
    padding: dimensions[5],
    position: 'absolute',
    right: 0,
  },
  buttonWrapper: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: 12,
  },
  contentWrapper: {
    flex: 1,
    flexDirection: 'column',
    gap: dimensions[5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  metaText: {
    gap: dimensions[2],
    marginTop: dimensions[3],
  },
});

export { styles };
