import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  leaves: {
    height: dimensions[5],
    width: dimensions[2],
  },
  nextButton: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors._newColors.common.white,
    borderRadius: 6,
    height: dimensions[6],
    justifyContent: 'center',
    padding: dimensions[2],
  },
  title: {},
  titleView: { flexDirection: 'row', justifyContent: 'center' },
});

export { styles };
