import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  gradient: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 16,
    paddingLeft: 20,
    position: 'absolute',
    top: 0,
    width: '100%',
  },
  keyboardFrame: { gap: dimensions[2] },
  promptSuggestionWrapper: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    paddingHorizontal: 20,
    position: 'absolute',
    right: 0,
    top: 0,
  },
});

export default styles;
