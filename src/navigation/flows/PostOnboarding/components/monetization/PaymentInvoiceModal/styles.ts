import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionView: {
    alignItems: 'center',
    borderRadius: dimensions[5],
    bottom: dimensions[2],
    gap: dimensions[7],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    opacity: 0.6,
  },
  bg2: {
    backgroundColor: colors._newColors.greenShades.matchRecCard,
    borderColor: colors._newColors.greenShades.matchRecCard,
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
