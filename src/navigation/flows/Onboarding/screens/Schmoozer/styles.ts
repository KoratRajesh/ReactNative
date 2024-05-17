import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors._newColors.common.white,
    bottom: 0,
    left: 0,
    minHeight: dimensions[13],
    paddingBottom: 32,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: 12,
    position: 'absolute',
    right: 0,
  },
  card: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[3],
    overflow: 'hidden',
  },
  contentWrapper: {
    flex: 1,
    flexDirection: 'column',
    gap: dimensions[8],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  extraMetaText: {
    color: colors._newColors.typography.onyx,
  },
  image: {
    aspectRatio: 3 / 4,
    width: '100%',
  },
  innerWrapper: {
    flexDirection: 'column',
    gap: dimensions[6],
  },
  lottie: {
    aspectRatio: 1 / 1,
    bottom: -100,
    position: 'absolute',
    width: '100%',
  },
  lowerGradient: {
    bottom: 0,
    height: 400,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  metaText: {
    gap: dimensions[2],
    marginTop: dimensions[3],
  },
  name: {
    bottom: 20,
    color: colors._newColors.common.white,
    left: 12,
    position: 'absolute',
  },
  stamp: {
    bottom: 0,
    height: 100,
    position: 'absolute',
    right: 0,
    width: 100,
  },
  textView: {
    alignSelf: 'center',
    position: 'absolute',
    top: dimensions[6],
  },
  title: {
    fontSize: 35,
    lineHeight: 26,
    padding: 10,
  },
  upperGradient: {
    height: 400,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
});

export { styles };
