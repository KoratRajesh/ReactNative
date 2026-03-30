import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions } from 'react-native';
import { StyleSheet } from 'react-native';

const WINDOW_WIDTH = Dimensions.get('window').width;
const TEXT_COLOR = '#95A4B2';
const COLOR = '#093B5D';
export const styles = StyleSheet.create({
  bgGradient: StyleSheet.absoluteFillObject,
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
  blurViewText: {
    color: colors.background.white,
  },
  buttonContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    padding: dimensions[3],
    paddingTop: 0,
    width: '100%',
  },
  cardContainer: {
    borderRadius: borderRadii.md,
    flex: 1,
    marginRight: dimensions[6],
    overflow: 'hidden',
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
  headerText: {
    color: TEXT_COLOR,
    marginLeft: dimensions[2],
  },
  headerTitleText: {
    color: colors.typography.vampireBlack,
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
  matchMakerTag: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    paddingHorizontal: 6,
    paddingVertical: 4,
    position: 'absolute',
    right: 8,
    top: 8,
  },
  nameText: {
    color: colors.common.white,
  },
  pokeIcon: {
    height: dimensions[4],
    width: dimensions[4],
  },
  pokedYouHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: dimensions[5],
    paddingRight: dimensions[4],
  },
  pokedYouIcon: {
    aspectRatio: 1,
    height: dimensions[4],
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
    justifyContent: 'center',
    margin: dimensions[2],
    minHeight: 52,
    padding: dimensions[2],
  },
  pokedYouNameContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    padding: dimensions[2],
  },
  pokedYouScrollContent: {
    paddingHorizontal: dimensions[5],
  },
  pokedYouTagItemBlack: {
    backgroundColor: colors.common.black_rgba,
  },
  pokedYouTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  pokedYouWrap: {
    gap: dimensions[4],
    paddingVertical: dimensions[5],
  },
  spacer: {
    height: dimensions[6],
  },
  tagItem: {
    alignItems: 'center',
    backgroundColor: colors.common.white_11,
    borderRadius: borderRadii.md,
    flexDirection: 'row',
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
  timerButton: {
    alignItems: 'center',
    backgroundColor: COLOR,
    borderColor: colors.background.tidalGreen,
    borderRadius: borderRadii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: dimensions[0.5],
    paddingHorizontal: dimensions[1],
    paddingVertical: dimensions[1],
  },
  titleText: {
    marginHorizontal: dimensions[5],
    marginTop: dimensions[3],
    textAlign: 'center',
  },
  verifiedIcon: { aspectRatio: 1, marginLeft: 4, width: 12 },
  viewAllText: {
    color: colors.primary.yaleBlue,
  },
  viewAllWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
});

export const gradientColors = {
  main: ['#FFFFFF', '#EDF6FF', '#DEEDF7'] as const,
  pokedYou: ['#DEEDF7', '#BFDBED', '#C8E0F0'] as const,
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
