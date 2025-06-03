import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  topView: {
    aspectRatio: 1,
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    height: dimensions[13],
    left: dimensions[6],
    position: 'absolute',
    top: dimensions[6],
    zIndex: 2,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
