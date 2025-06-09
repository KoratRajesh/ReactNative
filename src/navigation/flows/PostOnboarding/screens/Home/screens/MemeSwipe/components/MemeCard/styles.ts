import { Dimensions, StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const bg_color = 'rgba(0,0,0,0.80)';

const styles = StyleSheet.create({
  IGhandle: {
    alignItems: 'center',
    backgroundColor: bg_color,
    borderRadius: dimensions[5],
    flexDirection: 'row',
    gap: 2,
    justifyContent: 'flex-end',
    marginLeft: 'auto',
    overflow: 'hidden',
    paddingHorizontal: dimensions[1],
    paddingVertical: dimensions[0.5],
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
  creatorAvtar: {
    alignItems: 'center',
    aspectRatio: 1,
    height: dimensions[5],
    justifyContent: 'center',
    padding: 2,
  },
  creatorFallbackImage: {
    aspectRatio: 1.22,
    height: dimensions[4],
  },
  creatorFallbackView: {
    padding: 2,
  },
  creatorImageFrame: {
    aspectRatio: 1.18,
    height: dimensions[4],
  },
  creatorPhoto: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 12,
    position: 'absolute',
  },
  footerBlur: { flex: 1, width: '100%' },
  footerInfoView: {
    height: 68,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  handleImage: {
    aspectRatio: 1,
    height: dimensions[5],
  },
  handleName: { color: colors.common.white },
  handleVerifiedIcon: {
    aspectRatio: 1,
    height: 13,
  },
  headerBlur: {
    alignItems: 'flex-end',
    flex: 1,
    paddingEnd: dimensions[3],
    paddingTop: dimensions[2.5],
  },
  headerInfoView: {
    height: 44,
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
    left: dimensions[2],
    position: 'absolute',
    top: dimensions[2],
  },
  wrapper: {
    flex: 1,
    paddingBottom: 68, //meme reactions bar
    paddingTop: 44, // handleName bar
  },
});

export { styles };
