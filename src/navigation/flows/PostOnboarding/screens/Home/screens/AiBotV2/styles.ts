/* eslint-disable */

import { borderRadii, colors, dimensions } from '@foundation';
import { WINDOW_HEIGHT } from '@gorhom/bottom-sheet';
import { Dimensions, StyleSheet } from 'react-native';

const WINDOW_WIDTH = Dimensions.get('window').width;

export const CAROUSEL_HEIGHT = Math.min(
  360,
  Dimensions.get('window').height * 0.45
);

export const styles = StyleSheet.create({
  askButtonBorder: {
    borderColor: colors.primary.yaleBlue,
  },
  backgroundImage: {
    flex: 1,
    width: WINDOW_WIDTH,
  },
  buttonSpacer: {
    width: dimensions[2],
  },
  buttonViewContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[4],
    width: '100%',
  },
  callButtonAnimated: {
    backgroundColor: colors.semantics.aquaGreen,
    borderRadius: borderRadii.full,
    marginLeft: dimensions[2],
    padding: dimensions[3],
  },
  callButtonImage: {
    height: dimensions[4],
    tintColor: colors.common.white,
    width: dimensions[4],
  },
  container: {
    flex: 1,
  },

  // Footer component styles
  footerAnimatedContainer: {
    backgroundColor: colors.background.white,
    bottom: 0,
    left: 0,
    paddingTop: dimensions[2],
    position: 'absolute',
    right: 0,
  },
  headerContainer: {
    alignItems: 'center',
    backgroundColor: colors.background.arcticBlue,
    flexDirection: 'row',
    padding: dimensions[4],
  },
  headerPersonaContainer: {
    flex: 1,
  },
  headerPersonaImage: {
    borderRadius: borderRadii.full,
    height: dimensions[11],
    marginHorizontal: dimensions[4],
    width: dimensions[11],
  },
  infoContainer: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    marginTop: dimensions[3],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[1],
  },
  infoText: {
    color: colors.typography.onyx,
    marginLeft: dimensions[2],
  },
  inputBorder: {
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.lg,
    borderWidth: 1,
    flex: 1,
    paddingBottom: dimensions[4],
    padding: dimensions[4],
  },
  inputInnerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inputRowContainer: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inputViewContainer: {
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[3],
    width: '100%',
  },

  // List header component styles
  listHeaderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    margin: dimensions[4],
    padding: dimensions[4],
  },
  listHeaderSubtitle: {
    textAlign: 'center',
  },
  listHeaderTextContainer: {
    marginTop: dimensions[4],
  },
  listHeaderTitle: {
    color: colors.primary.yaleBlue,
    textAlign: 'center',
  },
  loadMoreContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  personaImage: {
    borderRadius: borderRadii.full,
    height: dimensions[20],
    width: dimensions[20],
  },
  sendButtonContainer: {
    marginLeft: dimensions[2],
  },
  sendButtonImage: {
    height: dimensions[4],
    transform: [{ scale: 1.5 }],
    width: dimensions[4],
  },
  sendButtonInner: {
    alignSelf: 'center',
  },
  suggestionChip: {
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.md,
    borderWidth: 1,
    paddingHorizontal: dimensions[2.5],
    paddingVertical: dimensions[1.5],
  },
  suggestionChipActive: {
    backgroundColor: colors.primary.yaleBlue,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.md,
    borderWidth: 1,
    paddingHorizontal: dimensions[2.5],
    paddingVertical: dimensions[1.5],
  },
  suggestionChipActiveText: {
    color: colors.common.white,
  },
  suggestionChipText: {
    color: colors.typography.onyx,
  },
  suggestionScrollContent: {
    gap: dimensions[2],
    paddingHorizontal: dimensions[4],
  },
  textInputStyle: {
    flex: 1,
    fontFamily: 'GT-Maru-Medium',
    fontSize: 14,
    lineHeight: 16,
    paddingBottom: 0,
    paddingTop: 0,
  },

  // Parent message (reply) styles
  parentMessageContainer: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[2],
  },
  parentMessageContent: {
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
  },
  parentMessageLabel: {
    color: colors.typography.tDisabled,
  },
  parentMessageText: {
    color: colors.typography.vampireBlack,
  },

  // Bot message styles
  botMessageRow: {
    flexDirection: 'row',
    marginLeft: dimensions[2],
  },
  botTriangleContainer: {
    left: 2.2,
    position: 'absolute',
    top: 11.8 / 2,
    zIndex: 1,
  },
  botMessageBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.background.greyish,
    borderColor: colors.background.greyish,
    borderRadius: borderRadii.md,
    borderTopLeftRadius: 0,
    borderWidth: 1,
    margin: dimensions[3],
    marginVertical: dimensions[1.5],
    maxWidth: WINDOW_WIDTH * 0.8,
    padding: dimensions[3],
  },
  messageTimeContainer: {
    width: '100%',
  },
  messageTime: {
    color: colors.typography.greyText,
    marginTop: dimensions[1],
    textAlign: 'right',
  },

  // User message styles
  userMessageRow: {
    flexDirection: 'row',
    marginRight: dimensions[2],
  },
  userTriangleContainer: {
    position: 'absolute',
    right: 2,
    top: 11.8 / 2,
    zIndex: 1,
  },
  userMessageBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.background.white,
    borderColor: colors.background.greyish,
    borderRadius: borderRadii.md,
    borderTopRightRadius: 0,
    borderWidth: 1,
    margin: dimensions[3],
    marginVertical: dimensions[1.5],
    maxWidth: WINDOW_WIDTH * 0.8,
    padding: dimensions[3],
  },
  replyPreviewContainer: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii.md,
    marginBottom: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[2],
  },
  replyPreviewText: {
    color: colors.typography.onyx,
  },

  // Wrapper styles
  userMessageWrapper: {
    flexDirection: 'row-reverse',
  },

  // PersonaSelectionScreen styles
  personaScreenContainer: {
    backgroundColor: colors.background.arcticBlue,
    flex: 1,
  },
  headerGradientInner: {
    alignItems: 'center',
    paddingTop: WINDOW_HEIGHT * 0.1,
    width: '100%',
  },
  avatarSectionContainer: {
    marginTop: dimensions[2.5],
  },
  avatarListContainer: {
    position: 'relative',
  },
  animatedAvatarRow: {
    flexDirection: 'row',
    gap: dimensions[6],
    paddingLeft: Dimensions.get('window').width / 2.25,
  },
  avatarImage: {
    borderRadius: borderRadii.full,
    height: 44,
    width: 44,
  },
  avatarSelectionIndicator: {
    alignItems: 'center',
    borderColor: colors.background.tidalGreen,
    borderRadius: borderRadii.full,
    borderWidth: 1.6,
    height: 60,
    justifyContent: 'center',
    left: Dimensions.get('window').width / 2.25 - 8,
    position: 'absolute',
    top: -8,
    width: 60,
  },
  personaTypeBadge: {
    alignSelf: 'center',
    backgroundColor: colors.background.greenOpaque,
    borderColor: colors.greenShades.greenDull1,
    borderRadius: borderRadii.md,
    borderWidth: 1,
    marginTop: dimensions[6],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  personaTypeText: {
    color: colors.background.tidalGreen,
    fontFamily: 'GT-Maru-Medium',
    fontSize: 14,
    letterSpacing: 0,
    lineHeight: 19,
  },
  headerGradientSpacer: {
    height: 110,
  },
  svgBackgroundContainer: {
    transform: [{ rotate: '180deg' }],
  },
  mainContentContainer: {
    transform: [{ translateY: -150 }],
  },
  personaCardOuterContainer: {
    alignSelf: 'center',
    padding: dimensions[3],
    width: WINDOW_WIDTH * 0.9,
  },
  personaCardTopSection: {
    backgroundColor: colors.primary.blueShadesBlue_0,
    borderTopLeftRadius: borderRadii['3xl'],
    borderTopRightRadius: borderRadii['3xl'],
    marginBottom: -dimensions[11],
    marginHorizontal: dimensions[6],
    padding: dimensions[3],
    paddingBottom: dimensions[10],
  },
  personaNameRow: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
  },
  personaNameText: {
    color: colors.typography.typoWhite,
    textAlign: 'center',
  },
  personaTopicsText: {
    color: colors.typography.typoWhite,
    marginTop: dimensions[1],
    textAlign: 'center',
  },
  carouselContainer: {
    position: 'relative',
  },
  carouselShadowCard: {
    backgroundColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.lg,
    height: Math.min(336, WINDOW_HEIGHT * 0.41),
    left: '50%',
    marginBottom: dimensions[4],
    position: 'absolute',
    top: dimensions[4],
    width: WINDOW_WIDTH * 0.9 - dimensions[18],
    zIndex: 0,
  },
  carouselStyle: {
    alignItems: 'center',
    justifyContent: 'center',
    width: WINDOW_WIDTH,
  },
  bottomButtonContainer: {
    alignSelf: 'center',
    padding: dimensions[3],
    width: WINDOW_WIDTH * 0.9,
  },
  bottomButtonInner: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderBottomLeftRadius: borderRadii.lg,
    borderBottomRightRadius: borderRadii.lg,
    flexDirection: 'row',
    marginHorizontal: dimensions[6],
    marginTop: -dimensions[12],
    padding: dimensions[3],
    paddingTop: dimensions[10],
    zIndex: -1,
  },
  callButtonSpacer: {
    width: dimensions[2],
  },
  callIcon: {
    height: dimensions[4],
    tintColor: colors.common.white,
    width: dimensions[4],
  },
  carouselItemPressable: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    marginHorizontal: dimensions[7],
  },
  carouselItemInner: {
    width: '100%',
  },
  personaImageBorder: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.lg,
    borderWidth: 1.2,
    overflow: 'hidden',
  },
  personaImageStyle: {
    height: CAROUSEL_HEIGHT,
    width: '100%',
  },
  personaImageGradient: {
    bottom: 0,
    left: 0,
    opacity: 0.6,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  lastMessageBadge: {
    alignSelf: 'center',
    borderRadius: borderRadii.lg,
    bottom: dimensions[2],
    flexDirection: 'row',
    justifyContent: 'center',
    left: dimensions[4],
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[2],
    position: 'absolute',
    right: dimensions[4],
  },
  blurViewStyle: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: -1,
  },
  newMessageContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-between',
  },
  newMessageContentRow: {
    flexDirection: 'row',
    flex: 1,
  },
  chatIconBlue: {
    aspectRatio: 1,
    height: 20,
  },
  newMessageText: {
    color: colors.common.white,
    flexShrink: 1,
  },
  replyButtonBadge: {
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderRadius: borderRadii.sm,
    marginLeft: dimensions[2],
    paddingHorizontal: dimensions[1.5],
    paddingVertical: dimensions[0.5],
  },
  replyButtonText: {
    color: colors.primary.yaleBlue,
    textAlign: 'center',
  },
  recentlyTalkedText: {
    color: colors.common.white,
  },

  // SelectedMessage styles
  selectedMessageRow: {
    flexDirection: 'row',
  },
  botTrianglePosition: {
    left: -8,
    position: 'absolute',
  },
  botMessageBubbleContainer: {
    alignSelf: 'flex-start',
    backgroundColor: colors.background.greyish,
    borderColor: colors.background.greyish,
    borderRadius: borderRadii.md,
    borderTopLeftRadius: 0,
    borderWidth: 1,
    maxWidth: WINDOW_WIDTH * 0.8,
    padding: dimensions[3],
  },
  messageTimeWrapper: {
    width: '100%',
  },
  messageTimeText: {
    color: colors.typography.greyText,
    marginTop: dimensions[1],
    textAlign: 'right',
  },
  userTrianglePosition: {
    position: 'absolute',
    right: -8,
    zIndex: 1,
  },
  userMessageBubbleContainer: {
    alignSelf: 'flex-start',
    backgroundColor: colors.background.white,
    borderColor: colors.background.greyish,
    borderRadius: borderRadii.md,
    borderTopRightRadius: 0,
    borderWidth: 1,
    maxWidth: WINDOW_WIDTH * 0.8,
    padding: dimensions[3],
  },
  selectedMessageReplyPreview: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii.md,
    marginBottom: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[2],
  },
  selectedMessageReplyText: {
    color: colors.typography.onyx,
  },
  menuOptionsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  menuDivider: {
    height: '100%',
    width: 1,
  },
  menuTextDanger: {
    color: colors.semantics.cinnamonRed,
  },

  // CallScreen styles
  callScreenGradientContainer: {
    flex: 1,
  },
  callScreenHeaderContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: dimensions[3],
  },
  callScreenHeaderText: {
    color: colors.common.white,
  },
  callScreenCallTimerText: {
    color: colors.divider.dividerBlueDiv,
    marginTop: dimensions[2.5],
  },
  callScreenLottieContainer: {
    alignSelf: 'center',
    width: WINDOW_WIDTH * 0.85,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callScreenLottieView: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  callScreenPersonaImage: {
    width: 108,
    height: 108,
    borderRadius: borderRadii.full,
  },
  callScreenSubtitleText: {
    color: colors.common.white,
  },
  callScreenSubtitleContainer: {
    backgroundColor: colors.typography.vampireBlack,
    padding: dimensions[4],
    borderRadius: borderRadii.md,
    marginTop: dimensions[5],
    marginHorizontal: dimensions[4],
  },
  callScreenBottomContainer: {
    paddingHorizontal: dimensions[4],
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  callScreenStatusText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  callScreenControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: dimensions[11],
    paddingHorizontal: dimensions[4],
  },
  callScreenMicButton: {
    padding: dimensions[4],
    borderRadius: borderRadii.full,
    backgroundColor: colors.background.iconGreyBackground,
  },
  callScreenNoInternetText: {
    color: colors.semantics.cinnamonRedRed_1,
    textAlign: 'center',
  },
  callScreenInterruptButton: {
    borderRadius: borderRadii.md,
    backgroundColor: colors.background.iconGreyBackground,
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[2],
  },
  callScreenInterruptButtonText: {
    color: colors.background.tidalGreen,
  },
  callScreenEndCallButton: {
    padding: dimensions[4],
    borderRadius: borderRadii.full,
    backgroundColor: colors.background.iconGreyBackground,
  },
});
