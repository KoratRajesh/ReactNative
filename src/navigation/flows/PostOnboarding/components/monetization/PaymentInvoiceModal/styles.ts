import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
const body_2_bg = '#F5FFD6';
const styles = StyleSheet.create({
  actionView: {
    alignItems: 'center',
    borderRadius: dimensions[3],
    bottom: dimensions[8],
    gap: dimensions[7],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.black,
    opacity: 0.6,
  },
  bg2: {
    backgroundColor: body_2_bg,
    borderColor: colors.darkGreen,
    borderRadius: 8,
    borderWidth: 1.2,
    padding: 12,
    width: '100%',
  },
  lottie: { aspectRatio: 1, height: dimensions[30] },
  text: {
    textAlign: 'center',
  },
  textGroup: {
    flexDirection: 'column',
    gap: dimensions[3],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[7],
    justifyContent: 'flex-end',
    paddingHorizontal: dimensions[5],
  },
});

export { styles };
