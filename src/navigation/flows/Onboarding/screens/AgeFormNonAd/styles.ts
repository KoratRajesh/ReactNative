import { dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonContainer: {
    bottom: 0,
    padding: dimensions[5],
    position: 'absolute',
    right: 0,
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
