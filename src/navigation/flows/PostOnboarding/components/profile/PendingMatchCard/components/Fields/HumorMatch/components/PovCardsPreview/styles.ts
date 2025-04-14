import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, Platform, StyleSheet } from 'react-native';

const bg_color = 'rgba(0,0,0,0.40)';

const styles = StyleSheet.create({
  cardsView: {
    flex: 1,
    marginBottom: dimensions[2],
  },
  carouselWrap: {
    alignSelf: 'center',
    width: '100%',
  },
  closeButtonWrap: {
    alignSelf: 'flex-start',
    padding: dimensions[1],
  },
  complimentIcon: { aspectRatio: 1, height: dimensions[4] },
  complimentText: { color: colors.common.white },
  complimentWrap: {
    alignItems: 'center',
    backgroundColor: colors.common.black + convertBase100ToHex(44),
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
    position: 'absolute',
  },
  content: { flex: 1 },
  dataContentStyle: { gap: 12, paddingHorizontal: dimensions[4] },
  footerView: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    flexDirection: 'row',
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  headerView: {
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[3],
  },
  insideWrapper: {
    marginTop: dimensions[4],
    width: '100%',
  },
  insightText: {
    color: colors.background.white,
    justifyContent: 'center',
    textAlign: 'center',
  },
  insightWrap: {
    height: dimensions[20],
    justifyContent: 'center',
    paddingHorizontal: dimensions[8],
    textAlign: 'center',
  },
  insightsCount: {
    color: colors.divider.dividerBlueDiv,
    flex: 1,
    textAlign: 'center',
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
    marginBottom: dimensions[4],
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
    gap: dimensions[2],
    marginBottom: Platform.OS === 'ios' ? dimensions[12] : dimensions[8],
    paddingHorizontal: dimensions[2],
  },
  screenBgGradient: {
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  videoView: { flex: 1 },
  wrapper: {
    flex: 1,
  },
});

export default styles;
