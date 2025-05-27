import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet, Dimensions } from 'react-native';
const screenWidth = Dimensions.get('window').width;
const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.75,
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    overflow: 'hidden',
    width: 120,
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: 20,
    gap: 24,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  offlineIcon: {
    aspectRatio: 1,
    bottom: 0,
    height: 32,
    left: (screenWidth - 40) / 2 + 12,
    position: 'absolute',
  },
  text: { color: colors.typography.onyx, textAlign: 'center' },
  textWrapper: {
    gap: dimensions[3],
  },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
  xmore: { color: colors.primary.yaleBlue },
});

export default styles;
