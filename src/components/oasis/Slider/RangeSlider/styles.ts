import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  textVariants,
} from '@foundation';

const THUMB_LABEL_HEIGHT = dimensions[5];
const THUMB_LABEL_GAP = dimensions[2];
const THUMB_SIZE = dimensions[6];

const styles = StyleSheet.create({
  selectedTrack: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.lilacPurple,
  },
  thumb: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.flashWhite,
    borderColor: colors.black,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thicker,
    height: THUMB_SIZE,
  },
  thumbLabel: {
    color: colors.onyx,
    fontFamily: textVariants['b2-m'].fontFamily,
    fontSize: textVariants['b2-m'].fontSize,
    padding: 0,
    textAlign: 'center',
  },
  thumbLabelWrapper: {
    alignItems: 'center',
    backgroundColor: colors.titanPurple,
    borderRadius: borderRadii['2xs'],
    height: THUMB_LABEL_HEIGHT,
    justifyContent: 'center',
    left: 0,
    marginBottom: dimensions[2],
    position: 'absolute',
    right: 0,
    top: 0,
  },
  thumbWrapper: {
    alignItems: 'center',
    height: THUMB_LABEL_HEIGHT + THUMB_LABEL_GAP + THUMB_SIZE,
    justifyContent: 'flex-end',
    position: 'absolute',
  },
  track: {
    backgroundColor: colors.chillGrey4,
    borderRadius: borderRadii.lg,
    height: dimensions[2],
    overflow: 'hidden',
    width: '100%',
  },
  wrapper: {
    height: THUMB_LABEL_HEIGHT + THUMB_LABEL_GAP + THUMB_SIZE,
    justifyContent: 'center',
    paddingTop: THUMB_LABEL_HEIGHT + THUMB_LABEL_GAP,
  },
});

export default styles;
