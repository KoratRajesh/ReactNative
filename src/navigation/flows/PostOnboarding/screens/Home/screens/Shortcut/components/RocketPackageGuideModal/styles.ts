import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  boostIcon: {
    aspectRatio: 1,
    height: 44,
  },
  footerInfo: {
    gap: 20,
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[1],
    width: '100%',
  },
  forBetter: {
    paddingLeft: 16,
    textAlign: 'left',
    width: '100%',
  },
  headerInfo: {
    flexDirection: 'row',
    gap: 3,
  },
  insideWrap: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 16,
    gap: 16,
    paddingBottom: 16,
    paddingTop: 20,
  },
  plusWrapper: {
    bottom: 12,
    left: 36,
    position: 'absolute',
    zIndex: 2,
  },
  shortcutIcon: {
    aspectRatio: 1,
    height: 44,
  },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
