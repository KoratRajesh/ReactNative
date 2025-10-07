import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 32 / 44,
    borderRadius: dimensions[1],
    borderWidth: 2,
    width: dimensions[6.5],
  },
  avatarWrapper: { flexDirection: 'row', top: 8 },
  backgroundImage: {
    borderTopLeftRadius: dimensions[5],
    borderTopRightRadius: dimensions[5],
    ...StyleSheet.absoluteFillObject,
    opacity: 0.12,
  },
  backgroundView: {
    borderTopLeftRadius: dimensions[5],
    borderTopRightRadius: dimensions[5],
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  centerContainer: { alignItems: 'center' },
  compatibilityImage: { aspectRatio: 4.9, height: dimensions[11] },
  humorScoreWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
  },
  scoreWrap: {
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    paddingHorizontal: dimensions[2.5],
    paddingVertical: 5,
  },
  vibeMatchText: {
    bottom: 8,
  },
  vibeMatchWrap: {
    alignItems: 'flex-end',
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[1.5],
    justifyContent: 'center',
  },
  wrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    borderTopLeftRadius: dimensions[5],
    borderTopRightRadius: dimensions[5],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[4],
    width: Dimensions.get('screen').width - 2 * (dimensions[5] + dimensions[4]),
  },
});

export default styles;
