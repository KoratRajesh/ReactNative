import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const bg_color = 'rgba(0,0,0,0.40)';

const styles = StyleSheet.create({
  cardsView: {
    flex: 1,
    marginBottom: dimensions[2],
  },
  carouselWrap: {
    alignSelf: 'center',
    height: '100%',
    width: '100%',
  },
  closeButtonWrap: {
    alignSelf: 'flex-start',
    padding: dimensions[1],
    zIndex: 2,
  },
  complimentIcon: { aspectRatio: 1, height: dimensions[4], top: 2 },
  complimentText: { color: colors.common.white },
  complimentWrap: {
    alignItems: 'center',
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[1.5],
    height: dimensions[9],
    paddingHorizontal: dimensions[3],
  },
  content: { flex: 1 },
  dataContentStyle: { gap: dimensions[3], paddingHorizontal: dimensions[4] },
  footerView: {
    backgroundColor: colors.common.black,
    flexDirection: 'row',
    height: dimensions[18],
    justifyContent: 'center',
    paddingTop: dimensions[2],
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  headerInside: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  headerView: {
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[3],
  },
  insideWrapper: {
    width: '100%',
  },
  insightText: {
    color: colors.background.white,
    justifyContent: 'center',
    textAlign: 'center',
  },
  insightWrap: {
    height: dimensions[18],
    justifyContent: 'center',
    marginTop: dimensions[3],
    paddingHorizontal: dimensions[8],
    textAlign: 'center',
  },
  insightsCount: {
    color: colors.divider.dividerBlueDiv,
    position: 'absolute',
    textAlign: 'center',
    width: '100%',
  },
  loaderWrapper: {
    height: '100%',
    justifyContent: 'center',
    position: 'absolute',
    width: '100%',
    zIndex: 3,
  },
  lottie: {
    alignSelf: 'center',
    height: dimensions[15],
    width: dimensions[15],
  },
  mediaWrap: {
    flex: 1,
    justifyContent: 'flex-end',
    width: '100%',
  },
  muteIcon: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: bg_color,
    borderRadius: borderRadii.full,
    bottom: 12,
    height: dimensions[11],
    justifyContent: 'center',
    position: 'absolute',
    right: 12,
  },
  nextBtn: {
    backgroundColor: colors.common.black,
    borderColor: colors.typography.onyx,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    padding: dimensions[2],
    position: 'absolute',
    right: dimensions[5],
    top: dimensions[2.5],
  },
  povContainer: {
    borderRadius: borderRadii.sm,
    flex: 1,
    overflow: 'hidden',
  },
  povMeme: {
    flex: 1,
  },
  pressablePlay: {
    aspectRatio: 1,
    height: 64,
    left: Dimensions.get('screen').width / 2 - 32,
    position: 'absolute',
    top: '50%',
  },
  prevBtn: {
    backgroundColor: colors.common.black,
    borderColor: colors.typography.onyx,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    left: dimensions[5],
    padding: dimensions[2],
    position: 'absolute',
    top: dimensions[2.5],
  },
  previewIcon: {
    height: 40,
    left: '45%',
    position: 'absolute',
    top: '45%',
    width: 40,
    zIndex: 1,
  },
  renderItemWrap: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[3],
    paddingHorizontal: dimensions[2],
  },
  screenBgGradient: {
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  sendIcon: { top: 1 },
  sendMessage: {
    alignItems: 'center',
    bottom: 2,
    flexDirection: 'row',
    gap: 8,
  },
  sendMessageText: { color: colors.common.white },
  videoView: { flex: 1 },
  wrapper: {
    flex: 1,
  },
});

export default styles;
