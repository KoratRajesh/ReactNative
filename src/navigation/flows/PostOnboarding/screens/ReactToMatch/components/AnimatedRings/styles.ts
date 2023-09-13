import { StyleSheet } from 'react-native';

import { borderRadii, dimensions } from '@foundation';

const styles = StyleSheet.create({
  fillerBackground: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadii['full'],
  },
  firstRing: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['full'],
    padding: dimensions[7.5],
    width: '100%',
  },
  starsBackground: {
    aspectRatio: 1 / 1,
    flex: 1,
  },
  starsBackgroundWrapper: {
    aspectRatio: 1 / 1,
    position: 'absolute',
    width: '100%',
  },
  wrapper: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['full'],
    position: 'relative',
    width: '100%',
  },
});

export default styles;
