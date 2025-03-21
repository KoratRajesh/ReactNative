import { Dimensions, StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const bg_color = 'rgba(0,0,0,0.80)';

const styles = StyleSheet.create({
  IGhandle: {
    alignItems: 'center',
    backgroundColor: bg_color,
    borderColor: colors.typography.tDisabled,
    borderRadius: dimensions[5],
    borderWidth: borderWidths.thin,
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'flex-end',
    marginLeft: 'auto',
    overflow: 'hidden',
    paddingRight: dimensions[1],
  },
  actionBar: {
    bottom: dimensions[4],
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[4],
    position: 'absolute',
    width: '100%',
    zIndex: 1,
  },
  actionButtons: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  handleImage: {
    aspectRatio: 1,
    height: dimensions[6],
  },
  handleName: { color: colors.common.white },
  handleVerifiedIcon: {
    aspectRatio: 1,
    height: dimensions[3],
  },
  lottie: {
    height: dimensions[20],
    width: dimensions[20],
  },
  memeImage: { flex: 1 },
  playLargeIcon: {
    height: 60,
    width: 60,
  },
  pressablePlay: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: bg_color,
    borderRadius: borderRadii.full,
    height: dimensions[11],
    justifyContent: 'center',
    left: Dimensions.get('screen').width / 2 - dimensions[11],
    position: 'absolute',
    zIndex: 1,
  },
  topGradient: {
    borderRadius: 20,
    height: 48,
    left: 12,
    position: 'absolute',
    top: 12,
  },
});

export { styles };
