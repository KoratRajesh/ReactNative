import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttoWrapperDefaultUser: {
    backgroundColor: colors.common.white,
    bottom: 0,
    gap: 12,
    left: 0,
    minHeight: dimensions[13],
    paddingBottom: 32,
    paddingHorizontal: dimensions[5],
    paddingTop: 16,
    position: 'absolute',
    right: 0,
  },
  buttonWrapper: {
    // backgroundColor: colors.common.white,
    // bottom: 0,
    gap: dimensions[5],
    left: 0,
    minHeight: dimensions[13],
    paddingBottom: 32,
    paddingHorizontal: dimensions[5],
    // paddingTop: 16,
    // position: 'absolute',
    // right: 0,
  },
});

export default styles;
