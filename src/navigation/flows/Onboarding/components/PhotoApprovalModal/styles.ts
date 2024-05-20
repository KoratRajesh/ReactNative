import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    flex: 1,
    opacity: 0.7,
  },
  innerWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[5],
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  lottie: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii['full'],
    height: dimensions[41],
    position: 'absolute',
  },
  profilePic: {
    aspectRatio: 1,
    borderRadius: borderRadii['full'],
    height: dimensions[30],
  },
  profilePicWrapper: { alignItems: 'center' },
  text: { textAlign: 'center' },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
