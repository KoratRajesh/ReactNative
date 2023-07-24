import { StyleSheet } from 'react-native';

import { borderRadii, dimensions } from '@foundation';

const BG_COLOR1 = '#ADD4EC';
const BG_COLOR2 = '#A1CDE8';
const BG_COLOR3 = '#95C2DD';
const BG_COLOR4 = '#76ADCD';
const styles = StyleSheet.create({
  fillerBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: BG_COLOR1,
    borderRadius: borderRadii['full'],
  },
  firstRing: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    // backgroundColor: BG_COLOR1,
    justifyContent: 'center',
  },
  fourthRing: {
    backgroundColor: BG_COLOR4,
  },
  ring: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['full'],
    padding: dimensions[7.5],
    width: '100%',
  },
  secondRing: {
    backgroundColor: BG_COLOR2,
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
  thirdRing: {
    backgroundColor: BG_COLOR3,
  },
  wrapper: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['full'],
    position: 'relative',
    width: '100%',
  },
});

export default styles;
