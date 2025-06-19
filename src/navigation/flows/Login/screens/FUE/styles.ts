import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, StyleSheet } from 'react-native';

const WAVE_HEIGHT = 15;
const styles = StyleSheet.create({
  backgroundCircles: {
    alignSelf: 'center',
    aspectRatio: 1,
    backgroundColor: colors.common.transparent,
    width: Dimensions.get('screen').width - 40,
  },
  findYourVibe: {
    color: colors.common.white,
    textAlign: 'center',
  },
  footer: {
    backgroundColor: colors.common.black,
    gap: dimensions[4],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  gapFill: {
    bottom: -1 * borderWidths.thin,
    height: borderWidths.thicker,
    left: 0,
    position: 'absolute',
    width: '100%',
    zIndex: -1,
  },
  infoIcon: {
    height: dimensions[4.5],
    width: dimensions[6.5],
  },
  infoText: {
    color: colors.typography.tDisabled,
    textAlign: 'center',
    width: '100%',
  },
  infoWrapper: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: dimensions[1.5],
  },
  linearGradient: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  metaTextContainer: {
    gap: dimensions[4],
  },
  outlinedText: { alignSelf: 'center' },
  paginationContainer: {
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  ratingDatesInfo: {
    flexDirection: 'row',
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
  ratingDatesView: {
    alignItems: 'center',
    backgroundColor: colors.common.white + convertBase100ToHex(12),
    borderRadius: borderRadii.sm,
    flex: 1,
    gap: dimensions[1],
    paddingBottom: dimensions[1],
    paddingHorizontal: dimensions[2],
    paddingTop: dimensions[2],
  },
  titleContainer: { alignItems: 'center' },
  titleWrap: { alignItems: 'center' },
  tncTitle: {
    color: colors.typography.tDisabled,
    textAlign: 'center',
  },
  underlineText: {
    color: colors.typography.tDisabled,
    textDecorationLine: 'underline',
  },
  videoView: {
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  videoWrap: {
    flex: 1,
  },
  wave: {
    height: WAVE_HEIGHT,
    position: 'relative',
    width: '100%',
    zIndex: 1,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
