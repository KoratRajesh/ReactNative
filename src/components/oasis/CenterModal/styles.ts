import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    flex: 1,
    opacity: 0.7,
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    padding: dimensions[4],
  },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[10],
  },
});

export default styles;
