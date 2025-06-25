import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  colorBgView: {
    backgroundColor: colors.background.arcticBlue,
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  insideWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
  },
  rightIconsWrapper: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  wrapper: {
    left: 0,
    position: 'absolute',
    right: 0,
    zIndex: 2,
  },
});

export default styles;
