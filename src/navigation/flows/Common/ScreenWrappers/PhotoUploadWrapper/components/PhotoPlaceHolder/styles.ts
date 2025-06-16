import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  placeholderInsideWrap: {
    flexDirection: 'row',
    gap: 2,
    marginHorizontal: 16,
  },
  placeholderText: {
    color: colors.typography.blueDisabled,
    textAlign: 'center',
  },
  placeholderWrap: {
    alignContent: 'center',
    bottom: 0,
    flexDirection: 'row',
    height: dimensions[9],
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
  },
});

export default styles;
