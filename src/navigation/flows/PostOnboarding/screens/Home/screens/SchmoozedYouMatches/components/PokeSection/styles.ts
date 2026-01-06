import {
  GTMaruFont,
  borderRadii,
  colors,
  dimensions,
  textVariants,
} from '@foundation';

import { Dimensions } from 'react-native';
/* eslint-disable react-native/sort-styles */
import { StyleSheet } from 'react-native';

const WINDOW_WIDTH = Dimensions.get('window').width;
const TEXT_COLOR = '#95A4B2';
const BORDER_COLOR = '#202528';
const COLOR = '#093B5D';
export const styles = StyleSheet.create({
  activeIndicator: {
    alignItems: 'center',
    backgroundColor: colors.semantics.aquaGreenGreen_2,
    borderRadius: borderRadii.full,
    justifyContent: 'center',
    padding: 3,
  },
  activeIndicatorDot: {
    aspectRatio: 1,
    backgroundColor: colors.semantics.aquaGreen,
    borderRadius: borderRadii.full,
    height: 5,
  },
  blurView: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1,
  },

  blurViewButton: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.background.white,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.md,
    borderWidth: 1.5,
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: dimensions[3],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },

  blurViewButtonText: {
    color: colors.primary.yaleBlue,
    marginRight: dimensions[1],
  },

  blurViewContainer: {
    // Container for blur view content
  },

  blurViewText: {
    color: colors.background.white,
  },

  buttonContainer: {
    padding: dimensions[3],
    paddingTop: 0,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },

  cardContainer: {
    borderRadius: borderRadii.md,
    marginRight: dimensions[6],
    overflow: 'hidden',
    flex: 1,
  },

  container: {
    // Main container - no specific styles needed
  },

  footerSection: {
    backgroundColor: colors.common.black,
    borderBottomLeftRadius: borderRadii.md,
    borderBottomRightRadius: borderRadii.md,
  },

  gradientContainer: {
    marginTop: -1,
    paddingTop: dimensions[1],
    width: WINDOW_WIDTH,
  },

  headerSection: {
    flexDirection: 'row',
  },

  dismissButton: {
    padding: 4,
    borderRadius: borderRadii.full,
    borderColor: BORDER_COLOR,
    borderWidth: 1.35,
    height: 40,
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerText: {
    color: TEXT_COLOR,
    marginLeft: dimensions[2],
  },

  horizontalScrollContent: {
    paddingHorizontal: dimensions[5],
  },

  centerSingleItem: {
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: WINDOW_WIDTH,
    padding: 0,
  },

  imageBackground: {
    height: 300,
  },

  imageGradient: {
    flex: 1,
    padding: dimensions[3],
    paddingBottom: dimensions[1],
  },

  imageSpacer: {
    flex: 1,
  },

  knowMoreButton: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: dimensions[4],
    width: '100%',
  },

  knowMoreText: {
    color: colors.primary.yaleBlue,
  },

  nameSection: {
    alignItems: 'center',
    flexDirection: 'row',
  },

  nameText: {
    color: colors.common.white,
  },

  pokeIcon: {
    height: dimensions[4],
    width: dimensions[4],
  },

  // PokedYou Component Styles
  pokedYouContainer: {
    paddingVertical: dimensions[3],
  },

  pokedYouHeader: {
    paddingHorizontal: dimensions[5],
  },

  pokedYouIcon: {
    height: dimensions[5],
    marginRight: dimensions[1],
    width: dimensions[5],
  },

  pokedYouImageBackground: {
    borderRadius: borderRadii.md,
    height: 300,
    overflow: 'hidden',
    width: 247,
  },

  pokedYouImageGradient: {
    flex: 1,
  },

  pokedYouImageStyle: {
    borderRadius: borderRadii.md,
  },

  pokedYouMessageContainer: {
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderRadius: borderRadii.sm,
    margin: dimensions[2],
    padding: dimensions[2],
    minHeight: 52,
    justifyContent: 'center',
  },

  pokedYouNameContainer: {
    padding: dimensions[2],
  },

  pokedYouScrollContent: {
    paddingHorizontal: dimensions[5],
  },

  pokedYouSpacer: {
    height: dimensions[3],
  },

  pokedYouTagItemBlack: {
    backgroundColor: colors.common.black_rgba,
  },

  pokedYouTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: dimensions[1],
  },

  pokedYouTitleText: {
    color: colors.primary.blueShadesBlue_2,
  },

  spacer: {
    height: dimensions[6],
  },

  tagItem: {
    alignItems: 'center',
    backgroundColor: colors.common.white_11,
    borderRadius: borderRadii.md,
    flexDirection: 'row',
    // height: 32,
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1.5],
  },

  tagItemFirst: {
    marginLeft: 0,
  },

  tagItemNotFirst: {
    marginLeft: dimensions[2],
  },

  tagText: {
    color: colors.common.white,
    marginLeft: dimensions[1],
  },

  tagsScrollContent: {
    paddingHorizontal: dimensions[2],
  },

  titleText: {
    marginHorizontal: dimensions[5],
    textAlign: 'center',
    marginTop: dimensions[3],
  },

  // PokeMessage Component Styles
  pokeMessageContainer: {
    //@es-lint-disable-line
    flex: 1,
  },

  pokeMessageContent: {
    // Main content wrapper
  },

  pokeMessageGradient: {
    borderTopLeftRadius: borderRadii.lg,
    borderTopRightRadius: borderRadii.lg,
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[3],
  },

  pokeMessageHeader: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  pokeMessageHeaderText: {
    color: colors.greenShades.gShadesGreen_10,
  },

  pokeMessageTextInput: {
    backgroundColor: colors.primary.blueShadesBlue_9,
    borderRadius: borderRadii.md,
    fontFamily: GTMaruFont.Medium,
    fontSize: 14,
    letterSpacing: 0,
    lineHeight: 19,

    // marginTop: dimensions[2],
    minHeight: 90,
    padding: dimensions[3],
    paddingTop: dimensions[2],
    textAlignVertical: 'top',
  },
  input: {
    color: colors.typography.vampireBlack,
    ...textVariants['b1-m'],
    flex: 1,
  },
  inputWrap: {
    backgroundColor: colors.primary.blueShadesBlue_9,
    borderRadius: borderRadii.sm,
    gap: dimensions[3],
    height: 80,
    padding: dimensions[3],
    width: Dimensions.get('screen').width - dimensions[12],
  },
  pokeMessageFooter: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.neonGreen,
    borderBottomLeftRadius: borderRadii.lg,
    borderBottomRightRadius: borderRadii.lg,
    borderTopColor: colors.primary.blueShades_12,
    borderTopWidth: 1,
    flexDirection: 'row',
    padding: dimensions[3],
    width: '100%',
  },

  pokeMessageFooterSpacer: {
    flex: 1,
  },

  pokeMessageRetrySection: {
    alignItems: 'center',
    flexDirection: 'row',
  },

  pokeMessageRetryText: {
    color: colors.background.tidalGreen,
    marginRight: dimensions[2],
  },

  pokeMessageButtonSpacer: {
    width: dimensions[5],
  },
  shimmerLottie: {
    flex: 1,
    width: '100%',
  },
  timerButton: {
    paddingVertical: dimensions[1],
    paddingHorizontal: dimensions[1],
    flexDirection: 'row',
    alignItems: 'center',
    gap: dimensions[0.5],
    backgroundColor: COLOR,
    borderRadius: borderRadii.md,
    borderColor: colors.background.tidalGreen,
    borderWidth: 1,
  },
});

export const gradientColors = {
  main: ['#FFFFFF', '#EDF6FF', '#DEEDF7'] as const,
  pokedYou: ['#DEEDF7', '#BFDBED', '#B4D4E9'] as const,
  image: [
    'rgba(0,0,0,0.9)',
    'rgba(0,0,0,0.4)',
    'rgba(0,0,0,0.07)',
    'rgba(0,0,0,0)',
    'rgba(0,0,0,0)',
  ] as const,
  pokedYouImage: [
    'rgba(0,0,0,0.9)',
    'rgba(0,0,0,0.8)',
    'rgba(0,0,0,0.7)',
    'rgba(0,0,0,0.5)',
    'rgba(0,0,0,0.275793)',
    'rgba(0,0,0,0)',
    'rgba(0,0,0,0)',
  ] as const,
  pokeMessage: ['#0C6267', '#052F34', '#04242A'] as const,
};

export const gradientProps = {
  main: {
    end: { x: 0.5, y: 1 },
    locations: [0, 0.898, 1] as const,
    start: { x: 0.5, y: 0 },
  },
  pokedYou: {
    end: { x: 0.5, y: 1 },
    locations: [0, 0.403, 1] as const,
    start: { x: 0.5, y: 0 },
  },
  image: {
    end: { x: 0.5, y: 0 },
    locations: [0, 0.0754, 0.1407, 0.1765, 1] as const,
    start: { x: 0.5, y: 1 },
  },
  pokedYouImage: {
    end: { x: 0.5, y: 0 },
    locations: [0, 0.1117, 0.2098, 0.2834, 0.4004, 0.5028, 1] as const,
    start: { x: 0.5, y: 1 },
  },
  pokeMessage: {
    end: { x: 0.5, y: 1 },
    locations: [0.053, 0.5078, 0.9579] as const,
    start: { x: 0.5, y: 0 },
  },
};
