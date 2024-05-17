import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const bg_color = 'rgba(0,0,0,0.40)';

const styles = StyleSheet.create({
  actionButtons: {
    aspectRatio: 1 / 5,
    height: '100%',
    position: 'absolute',
    top: 0,
    zIndex: 2,
  },
  dodgeText: {
    alignSelf: 'center',
    color: colors._newColors.common.white,
    flexWrap: 'wrap',
    flex: 1,
  },

  footer: {
    alignItems: 'center',
    backgroundColor: colors._newColors.greenShades.matchRecCard,
    flexDirection: 'row',
    gap: dimensions[2],
    height: 69,
    padding: 8,
  },
  footerText: {
    color: colors._newColors.common.white,
    flex: 1,
    textAlign: 'center',
  },
  fullScreenIcon: {
    bottom: dimensions[2.5],
    opacity: 0.52,
    position: 'absolute',
    right: dimensions[2.5],
    zIndex: 3,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  innerInsights: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  insights: {
    borderRadius: 12,
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  loaderWrapper: {
    left: '40%',
    position: 'absolute',
    top: '40%',
    zIndex: 3,
  },
  lottie: {
    alignSelf: 'center',
    height: dimensions[15],
    width: dimensions[15],
  },
  nextButton: {
    right: 0,
  },
  povContainer: {
    // borderTopLeftRadius: 12,
    // borderTopRightRadius: 12,
    flex: 1,
  },
  povMeme: {
    flex: 1,
    marginBottom: dimensions[6],
    marginHorizontal: 20,
    marginTop: dimensions[6.5],
  },

  predictionTooltip: {
    bottom: 55,
    left: 16,
    position: 'absolute',
  },

  pressablePlay: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: bg_color,
    borderRadius: borderRadii.full,
    height: dimensions[11],
    justifyContent: 'center',
    left: Dimensions.get('screen').width / 2 - dimensions[8],
    position: 'absolute',
    zIndex: 1,
  },

  previewIcon: {
    height: 40,
    left: '45%',
    position: 'absolute',
    top: '45%',
    width: 40,
    zIndex: 1,
  },

  previousButton: {
    left: 0,
  },
  profilePicture: { borderRadius: 8, height: 32, width: 32 },
  tooltipWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.background.tidalGreen,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  upperDodgeContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    height: 69,
    padding: 16,
  },
});

export default styles;
