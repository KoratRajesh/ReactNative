import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  contentWrapper: {
    alignItems: 'center',
    gap: dimensions[10],
    padding: dimensions[4],
  },
  lottie: {
    height: dimensions[41],
    justifyContent: 'center',
    width: dimensions[44],
  },
  mainWrapper: {
    height: '100%',
    width: '100%',
  },
  title: {
    color: colors.greenShades.gShadesGreen_8,
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    borderRadius: borderRadii.lg,
    flex: 1,
    justifyContent: 'center',
    overflow: 'hidden',
  },
});

export default styles;
