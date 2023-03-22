import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const THUMB_LABEL_HEIGHT = dimensions[5];
const THUMB_LABEL_GAP = dimensions[2];
const THUMB_SIZE = dimensions[6];

const styles = StyleSheet.create({
  labelLessWrapper: {
    height: THUMB_SIZE,
    paddingTop: 0,
  },
  selectedTrack: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.lilacPurple,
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
