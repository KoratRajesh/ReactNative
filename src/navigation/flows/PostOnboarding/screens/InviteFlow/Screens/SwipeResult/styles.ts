import { borderRadii, colors, dimensions, gridSystem } from '@foundation';
import { convertBase100ToHex } from '@utils';

import { Dimensions, StyleSheet } from 'react-native';

const CARD_COLOR = '#D7EB9B';
const COUNTDOWN_COLOR = '#1576B8';
const MODAL_BG_COLOR = 'rgba(0, 0, 0, 0.6)';
const SCREEN_WIDTH = Dimensions.get('screen').width;
const styles = StyleSheet.create({
  backgroundRays: {
    borderRadius: borderRadii['sm'],
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  countdownText: { color: COUNTDOWN_COLOR, position: 'absolute', right: 18 },
  countdownWrapper: {
    alignContent: 'space-around',
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[1],
    paddingHorizontal: dimensions[2],

    paddingVertical: dimensions[4],
    width: '100%',
  },
  dogeImage: {
    height: dimensions[13],
    left: SCREEN_WIDTH / 2 - dimensions[10],
    position: 'absolute',
    top: dimensions[10.5],
    width: dimensions[13],
  },
  dogeShareImage: {
    height: dimensions[13],
    left: SCREEN_WIDTH / 2 - dimensions[14],
    position: 'absolute',
    top: -dimensions[8],
    width: dimensions[13],
  },
  doodleImageWrapper: {
    backgroundColor: colors.blueB1,
    borderBottomLeftRadius: borderRadii['sm'],
    borderBottomRightRadius: borderRadii['sm'],
    height: dimensions[10],

    width: '100%',
  },
  eventImage: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['sm'],
    width: '100%',
  },
  eventWrapper: {
    alignSelf: 'center',
    backgroundColor: CARD_COLOR,
    borderRadius: borderRadii['sm'],

    flex: 1,
    marginHorizontal: dimensions[4],

    marginTop: dimensions[6],
  },
  gradientWrapper: {
    borderTopLeftRadius: borderRadii['sm'],
    borderTopRightRadius: borderRadii['sm'],
    height: 90,
    position: 'absolute',
    top: 0,
    width: '100%',
  },
  gridImageWrapper: {
    borderTopLeftRadius: borderRadii['sm'],
    borderTopRightRadius: borderRadii['sm'],
    height: 188,
    width: '100%',
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingHorizontal: dimensions[5],
  },
  icon: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    width: dimensions[10],
  },
  innerWrapper: {
    backgroundColor: colors.white,
    borderRadius: borderRadii['sm'],
    flex: 1,
    marginTop: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[6],
  },

  inviteGradientWrapper: {
    borderBottomLeftRadius: borderRadii['sm'],
    borderBottomRightRadius: borderRadii['sm'],

    bottom: 0,
    position: 'absolute',
    width: '100%',
  },
  matchesWrapper: {
    backgroundColor: CARD_COLOR,
    borderRadius: borderRadii['sm'],
    height: 260,
    marginHorizontal: dimensions[4],
    marginTop: dimensions[8],
  },
  modal: {
    alignItems: 'center',
    backgroundColor: MODAL_BG_COLOR,
    flex: 1,
    gap: dimensions[5],
    justifyContent: 'center',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  modalButton: {
    color: colors.blueTypo,
  },

  modalButtonWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'flex-end',
    marginRight: dimensions[2],
  },
  otherCityWrapper: {
    backgroundColor: CARD_COLOR,
    borderRadius: borderRadii['sm'],
    height: 400,
    marginHorizontal: 16,
    marginTop: 16,
  },
  playButton: {
    alignSelf: 'center',
    height: dimensions[10],
    position: 'absolute',
    top: (2 / 3) * (SCREEN_WIDTH - dimensions[12]),
    width: dimensions[10],
  },
  profileCompleteWrapper: {
    marginHorizontal: dimensions[4],
    shadowColor: colors.black + convertBase100ToHex(40),
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 1,

    shadowRadius: 4,

    // overflow: 'visible',
  },
  resultHeader: {
    fontFamily: 'BonaNova-Bold',
    fontSize: 16,
    letterSpacing: 0.4,
    lineHeight: 22,
    textAlign: 'center',
  },
  resultText: {
    fontFamily: 'BonaNova-Regular',
    fontSize: 18,
    letterSpacing: 0.4,
    lineHeight: 22,
    marginTop: dimensions[2],
    textAlign: 'center',
  },
  resultWrapper: {
    backgroundColor: CARD_COLOR,
    borderRadius: borderRadii['sm'],
    flex: 1,
    gap: dimensions[3],
    marginHorizontal: dimensions[4],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[5],
  },
  shareCardWrapper: {
    alignSelf: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadii['sm'],
    marginTop: dimensions[2],
    paddingTop: dimensions[4],
    shadowColor: colors.vampireBlack,
    shadowOffset: {
      width: -1,
      height: 1,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    width: SCREEN_WIDTH - dimensions[8],
  },
  shareInnerWrapper: {
    backgroundColor: colors.tidalGreen,
    borderRadius: borderRadii['sm'],
    flex: 1,

    marginBottom: dimensions[4],
    marginHorizontal: dimensions[4],
    marginTop: dimensions[8],
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[6],
  },
  shareRowWrapper: {
    gap: dimensions[4],
    marginTop: dimensions[4],

    paddingHorizontal: dimensions[4],
  },
  shareWrapper: {
    alignItems: 'center',

    flexDirection: 'row',
    gap: dimensions[3],
    width: '100%',
  },
  videoWrapper: {
    backgroundColor: CARD_COLOR,
    borderRadius: borderRadii['sm'],
    flex: 1,
    marginBottom: dimensions[8],
    marginHorizontal: dimensions[4],
    marginTop: dimensions[10],
    padding: dimensions[5],
  },
  whatsappWrapper: {
    alignItems: 'center',
    flexDirection: 'column',
    gap: dimensions[2],
  },
  wrapper: {
    backgroundColor: colors.tidalGreen,
    flex: 1,
    gap: dimensions[3],
    height: '100%',

    // paddingHorizontal: dimensions[4],
    width: '100%',
  },
});

export default styles;
