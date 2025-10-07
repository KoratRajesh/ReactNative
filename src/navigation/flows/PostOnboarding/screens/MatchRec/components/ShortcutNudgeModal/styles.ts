import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.75,
  },
  buttonWrap: {
    gap: dimensions[2],
    paddingBottom: 16,
    paddingHorizontal: 40,
  },
  impressVideo: {
    aspectRatio: 1.77,
    width: '100%',
  },
  infoText: {
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
    textAlign: 'center',
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    overflow: 'hidden',
  },
  supervibeButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    height: dimensions[7],
    justifyContent: 'center',
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
