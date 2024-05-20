import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    flex: 1,
    opacity: 0.7,
  },
  innerWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: 8,
    height: Dimensions.get('window').height * 0.6,
    overflow: 'hidden',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
