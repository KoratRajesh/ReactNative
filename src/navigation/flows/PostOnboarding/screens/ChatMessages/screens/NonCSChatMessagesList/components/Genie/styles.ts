import { Platform, StyleSheet, Dimensions } from 'react-native';
import {
  borderRadii,
  colors,
  dimensions,
  dimensions as dims,
} from '@foundation';

const { width: screenWidth } = Dimensions.get('window');

// Color constants from GeneiV2.tsx
export const SHIMMER_DARK = '#1A3A52';
export const SHIMMER_LIGHT = '#2A5070';
export const BOT_BUBBLE_BG = '#DEEDF714';
export const BLUE_WITH_OPACITY = '#DEEDF714';

// Reusable bubble style
export const userBubbleStyle = {
  backgroundColor: colors.primary.blueShadesBlue_3,
  borderTopLeftRadius: borderRadii.md,
  borderBottomLeftRadius: borderRadii.md,
  borderBottomRightRadius: borderRadii.md,
  paddingVertical: dims[2],
  paddingHorizontal: dims[2.5],
  maxWidth: '80%',
};

const textColor = '#79855A';
export const styles = StyleSheet.create({
  bgWrap: StyleSheet.absoluteFillObject,
  overlay: {
    backgroundColor: colors.common.white_50,
    borderRadius: borderRadii.full,
    ...StyleSheet.absoluteFillObject,
  },
  // AI message styles
  // eslint-disable-next-line react-native/sort-styles
  aiMessageGradient: {
    alignSelf: 'flex-start',
    backgroundColor: undefined, // Platform specific
    borderColor: colors.background.greyish,
    borderRadius: borderRadii.md,
    borderTopLeftRadius: 0,
    borderWidth: 1,
    margin: dims[3],
    marginVertical: dims[1.5],
    maxWidth: screenWidth * 0.8,
    padding: dims[3],
  },
  footerWrap: {
    alignItems: 'center',
    backgroundColor: colors.background.arcticBlue,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    marginTop: dimensions[2],
    paddingBottom: Platform.OS === 'ios' ? 0 : dimensions[6],
    paddingHorizontal: dimensions[5],
  },
  galleryButton: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.full,
    borderWidth: 1.6,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  text: {
    color: textColor,
    textAlign: 'center',
  },
  heartDivider: {
    flex: 1,
    height: 4,
    opacity: 0.7,
  },
  aiMessageTriangle: {
    left: 2.2,
    position: 'absolute',
    top: 11.8 / 2,
    zIndex: 1,
  },

  // Main container styles
  container: {
    flex: 1,
  },

  // FlatList styles
  flatListContentContainer: {
    paddingHorizontal: dims[2],
  },

  // Message container styles
  messageContainer: {
    alignItems: 'center',
    width: '100%',
  },

  // User message styles
  userMessageContainer: {
    alignSelf: 'flex-end',
    backgroundColor: colors.background.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.md,
    borderTopRightRadius: 0,
    borderWidth: 1,
    margin: dims[3],
    marginVertical: dims[1.5],
    maxWidth: screenWidth * 0.8,
  },

  userMessageTriangle: {
    position: 'absolute',
    right: 11 * -1,
    top: -1,
  },

  // Copy button styles
  //eslint-disable-next-line
  copyButton: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_9,
    borderRadius: borderRadii.full,
    height: dims[5],
    justifyContent: 'center',
    position: 'absolute',
    right: -dims[1],
    top: -dims[1],
    width: dims[5],
    zIndex: 1,
  },

  // Message content styles
  messageContent: {
    backgroundColor: colors.background.lightGreyish,
    borderRadius: borderRadii.sm,
    padding: dims[2],
    paddingRight: dims[3],
  },

  messageText: {
    color: colors.primary.blueShadesBlue_0,
  },

  // Retry button styles
  retryButton: {
    alignItems: 'center',
    alignSelf: 'flex-end',
    borderRadius: borderRadii.lg,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: dims[2],
    paddingVertical: dims[1],
  },

  retryButtonText: {
    marginLeft: dims[1],
  },

  // Personalize text message styles
  personalizeMessageContainer: {
    marginTop: dims[3],
  },

  personalizeMessageItem: {
    backgroundColor: colors.primary.blueShadesBlue_0,
    borderRadius: borderRadii.sm,
    marginTop: 0,
    padding: dims[2],
    paddingRight: dims[4],
  },

  personalizeMessageItemWithMargin: {
    backgroundColor: colors.primary.blueShadesBlue_0,
    borderRadius: borderRadii.sm,
    marginTop: dims[2],
    padding: dims[2],
    paddingRight: dims[4],
  },

  // Explain message styles
  explainMessageItem: {
    borderRadius: borderRadii.sm,
    marginTop: 0,
    paddingRight: dims[4],
  },

  explainMessageItemWithMargin: {
    borderRadius: borderRadii.sm,
    marginTop: dims[4],
    paddingRight: dims[4],
  },

  explainMessageSubHeader: {
    color: colors.typography.blueDisabled,
  },

  explainMessageText: {
    color: colors.background.white,
  },

  explainMessageSpacer: {
    height: dims[2],
  },

  // Reply message styles
  replyMessageItem: {
    backgroundColor: colors.primary.blueShadesBlue_0,
    borderRadius: borderRadii.sm,
    marginTop: dims[3],
    padding: dims[2],
    paddingRight: dims[4],
  },

  replyMessageItemWithMargin: {
    backgroundColor: colors.primary.blueShadesBlue_0,
    borderRadius: borderRadii.sm,
    marginTop: dims[2],
    padding: dims[2],
    paddingRight: dims[4],
  },

  // Header text styles
  headerText: {
    color: colors.typography.blueDisabled,
  },

  // AI List Header styles
  aiListHeaderContainer: {
    marginBottom: dims[1.5],
    marginTop: dims[3],
    width: '100%',
  },

  aiListHeaderRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },

  aiListHeaderAvatar: {
    borderRadius: borderRadii.full,
    height: dims[5],
    width: dims[5],
  },

  aiListHeaderBotIcon: {
    backgroundColor: colors.background.white,
    borderRadius: dims[4],
    marginLeft: dims[1] * -1,
    padding: dims[1],
  },

  aiListHeaderSpacer: {
    width: dims[1],
  },

  aiListHeaderNameContainer: {
    borderRadius: borderRadii.md,
    overflow: 'hidden',
    paddingHorizontal: dims[2],
    paddingVertical: dims[0.5],
  },

  aiListHeaderNameText: {
    color: colors.typography.onyx,
  },

  aiListHeaderInfoContainer: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    justifyContent: 'center',
    marginHorizontal: dims[4],
    marginTop: dims[3],
    paddingVertical: dims[2],
  },

  aiListHeaderInfoSpacer: {
    width: dims[1],
  },

  aiListHeaderInfoText: {
    color: colors.typography.onyx,
  },

  // Footer styles
  footerContainer: {
    backgroundColor: colors.background.arcticBlue,
  },

  footerButton: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.md,
    borderWidth: 2,
    flexDirection: 'row',
    justifyContent: 'center',
    marginHorizontal: dims[5],
    marginTop: dims[2],
    padding: dims[4],
  },

  footerButtonText: {
    color: colors.primary.yaleBlue,
  },

  footerButtonSpacer: {
    width: dims[1],
  },

  // Ask AI Bottom Sheet styles
  askAiBottomSheetOverlay: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },

  askAiBottomSheetContainer: {
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.md,
    bottom: 0,
    left: dims[4],
    position: 'absolute',
    right: dims[4],
  },

  askAiBottomSheetContent: {
    padding: dims[4],
    paddingTop: dims[52 / 4],
  },

  askAiBottomSheetLottie: {
    alignSelf: 'center',
    height: 60,
    position: 'absolute',
    top: -30,
    width: 60,
  },

  askAiBottomSheetTitle: {
    // No specific styles needed
  },

  askAiBottomSheetOptionsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: dims[4],
    width: '100%',
  },

  askAiBottomSheetGradient: {
    borderRadius: borderRadii.md,
    maxWidth: '48%',
    padding: 1.2,
  },

  askAiBottomSheetOption: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii.md,
    height: 118,
    padding: dims[4],
  },

  askAiBottomSheetOptionText: {
    color: colors.primary.yaleBlue,
  },

  askAiBottomSheetOptionContent: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'space-between',
  },

  askAiBottomSheetOptionSpacer: {
    flex: 1,
  },

  askAiBottomSheetOptionsSpacer: {
    width: dims[4],
  },

  askAiBottomSheetDisabledRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: dims[4],
    opacity: 0.3,
    width: '100%',
  },

  askAiBottomSheetCloseButton: {
    alignItems: 'center',
    alignSelf: 'center',
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.md,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    margin: dims[4],
    paddingHorizontal: dims[2.5],
    paddingVertical: dims[2],
  },

  askAiBottomSheetCloseButtonText: {
    color: colors.primary.yaleBlue,
  },

  askAiBottomSheetCloseButtonSpacer: {
    width: dims[2],
  },

  // Language Bottom Sheet styles
  languageBottomSheetContent: {
    paddingBottom: dims[25],
    paddingHorizontal: dims[4],
    paddingTop: dims[52 / 4],
  },

  languageBottomSheetLottie: {
    alignSelf: 'center',
    height: 60,
    position: 'absolute',
    top: -30,
    width: 60,
  },

  languageBottomSheetHeader: {
    alignItems: 'center',
    flexDirection: 'row',
  },

  languageBottomSheetHeaderIcon: {
    height: dims[4],
    marginRight: dims[2],
    width: dims[4],
  },

  languageBottomSheetHeaderText: {
    color: colors.primary.yaleBlue,
  },

  languageBottomSheetChipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: dims[4],
  },

  languageBottomSheetSaveButton: {
    alignSelf: 'center',
    bottom: dims[8],
    left: dims[4],
    position: 'absolute',
    right: dims[4],
  },

  // Copy Copilot styles
  copyCopilotOverlay: {
    backgroundColor: colors.background.modalBackground,
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },

  copyCopilotContainer: {
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.sm,
    marginLeft: dims[4],
    padding: dims[3],
    position: 'absolute',
    width: 200,
    zIndex: 1,
  },

  copyCopilotButton: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  copyCopilotDivider: {
    backgroundColor: colors.divider.dividerBlueDiv,
    height: 1,
    marginVertical: dims[2],
    width: '100%',
  },

  copyCopilotMessageContainer: {
    left: dims[2],
    position: 'absolute',
    top: 0,
  },

  // Linear Gradient Overlay styles
  linearGradientOverlay: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1000,
  },

  blurView: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: -1,
  },

  animatedOverlay: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },

  // Lottie styles
  aiThinkingLottie: {
    height: 68 * 1.02,
    width: 176 * 1.02,
  },

  // Empty view styles
  emptyView: {
    // No specific styles needed
  },

  // Flex spacer styles
  flexSpacer: {
    flex: 1,
  },

  // Genie Settings Screen styles
  settingsContainer: {
    flex: 1,
  },

  settingsInfoContainer: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dims[2],
    justifyContent: 'center',
    marginHorizontal: dims[4],
    marginTop: dims[4],
    paddingHorizontal: dims[4],
    paddingVertical: dims[3],
  },

  settingsInfoText: {
    color: colors.typography.onyx,
  },

  settingsMainContainer: {
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.md,
    marginHorizontal: dims[4],
    marginTop: dims[4],
    paddingHorizontal: dims[4],
    paddingVertical: dims[6],
  },

  settingsLottie: {
    alignSelf: 'center',
    height: 60,
    width: 60,
  },

  settingsLanguageHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dims[2],
    marginTop: dims[6],
  },

  settingsLanguageHeaderText: {
    color: colors.primary.yaleBlue,
  },

  settingsLanguageChipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: dims[4],
  },

  settingsDivider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 1,
    marginVertical: dims[5],
    width: '100%',
  },

  settingsActionButton: {
    alignItems: 'center',
    flexDirection: 'row',
  },

  settingsActionButtonText: {
    color: colors.primary.yaleBlue,
    marginLeft: dims[2],
  },

  settingsBottomInfoContainer: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dims[2],
    justifyContent: 'center',
    marginBottom: dims[6],
    marginHorizontal: dims[4],
    marginTop: dims[4],
    paddingHorizontal: dims[4],
    paddingVertical: dims[3],
  },

  settingsBottomInfoText: {
    color: colors.typography.onyx,
  },

  confirmationModalIconWrapper: {
    alignItems: 'center',
    backgroundColor: colors.semantics.cinnamonRedRed_2,
    borderRadius: borderRadii.full,
    height: 60,
    justifyContent: 'center',
    width: 60,
  },

  // Header styles
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dims[3],
    paddingBottom: dims[3],
    paddingHorizontal: dims[5],
    width: '100%',
  },

  headerText: {
    flex: 1,
  },

  // GeneiV2.tsx styles
  geneiPressable: {
    flex: 1,
  },

  geneiBlurView: {
    bottom: 0,
    left: 0,
    position: 'absolute' as const,
    right: 0,
    top: 0,
  },

  geneiAnimatedView: {
    bottom: 0,
    left: 0,
    position: 'absolute' as const,
    right: 0,
  },

  largeHeaderContainer: {
    alignItems: 'center' as const,
    flexDirection: 'row' as const,
    justifyContent: 'center' as const,
  },

  largeHeaderContent: {
    alignItems: 'center' as const,
    flexDirection: 'column' as const,
    flex: 1,
    justifyContent: 'center' as const,
    padding: dims[4],
  },

  largeHeaderImage: {
    aspectRatio: 1,
    height: 80,
    marginRight: dims[4],
  },

  genieHeaderContainer: {
    alignItems: 'center' as const,
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    paddingRight: dims[4],
  },

  genieHeaderLeft: {
    alignItems: 'center' as const,
    flex: 1,
    flexDirection: 'row' as const,
    padding: dims[4],
  },

  genieHeaderImage: {
    aspectRatio: 1,
    height: 32,
    marginRight: dims[3],
  },

  genieHeaderShadow: {
    elevation: 4,
    shadowColor: colors.common.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
  },

  linearGradientContainer: {
    borderTopLeftRadius: borderRadii.md,
    borderTopRightRadius: borderRadii.md,
  },

  // Empty state styles
  emptyStateAnimated: {
    overflow: 'hidden' as const,
  },

  emptyStateDivider: {
    alignItems: 'center' as const,
    flexDirection: 'row' as const,
    gap: dims[5],
    justifyContent: 'center' as const,
    marginTop: dims[4],
    width: '100%',
  },

  emptyStateScrollView: {
    marginTop: dims[6],
  },

  emptyStateButton: {
    alignItems: 'center' as const,
    borderRadius: borderRadii.md,
    borderWidth: 1.2,
    justifyContent: 'center' as const,
    marginLeft: dims[4],
    paddingHorizontal: dims[4],
    paddingVertical: dims[2],
    width: 128,
  },

  emptyStateInfoBox: {
    backgroundColor: BLUE_WITH_OPACITY,
    borderRadius: borderRadii.lg,
    gap: dims[1],
    marginHorizontal: dims[4],
    marginTop: dims[7],
    paddingVertical: dims[3],
  },

  emptyStateInfoTitle: {
    color: colors.typography.typoWhite,
    textAlign: 'center' as const,
  },

  emptyStateInfoSubtitle: {
    color: colors.typography.blueDisabled_2,
    textAlign: 'center' as const,
  },

  // Messages view styles
  messagesListContainer: {
    paddingHorizontal: dims[4],
  },

  messagesContentContainer: {
    paddingVertical: dims[5],
  },

  shimmerPlaceholderContainer: {
    alignSelf: 'flex-start' as const,
    borderColor: colors.primary.blueShadesBlue_3,
    borderRadius: borderRadii.md,
    marginVertical: dims[1],
    paddingBottom: dims[2],
    paddingTop: dims[3],
  },

  shimmerPlaceholder: {
    borderRadius: borderRadii.sm,
    height: 10,
    marginBottom: dims[3],
    width: '100%',
  },

  shimmerPlaceholderMin: {
    borderRadius: borderRadii.sm,
    height: 10,
    marginBottom: dims[3],
    minWidth: '100%',
  },

  shimmerFooter: {
    alignItems: 'center' as const,
    flexDirection: 'row' as const,
    gap: dims[2],
    marginTop: dims[2],
  },

  shimmerFooterImage: {
    borderRadius: borderRadii.full,
    height: 16,
    width: 16,
  },

  // Message bubble styles
  replyContentContainer: {
    marginTop: dims[5],
  },

  replyMessageDivider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 1,
    marginVertical: dims[4],
    opacity: 0.2,
  },

  replyUserBubble: {
    flexDirection: 'row' as const,
  },

  replyTextContainer: {
    alignSelf: 'flex-start' as const,
    flexDirection: 'row' as const,
    gap: dims[2],
  },

  giveMoreButton: {
    alignItems: 'center' as const,
    backgroundColor: colors.common.black_30,
    borderRadius: borderRadii.lg,
    justifyContent: 'center' as const,
    marginTop: dims[5],
    padding: dims[3],
  },

  explainContentContainer: {
    marginTop: dims[4],
  },

  conversationStarterContainer: {
    gap: dims[6],
    marginTop: dims[6],
  },

  tabsContainer: {
    alignItems: 'center' as const,
    flexDirection: 'row' as const,
  },

  tabButton: {
    alignItems: 'center' as const,
    borderRadius: borderRadii.md,
    borderWidth: 1,
    flexDirection: 'row' as const,
    marginRight: dims[2],
    paddingHorizontal: dims[3],
    paddingVertical: dims[1],
  },

  messagesList: {
    gap: dims[3],
  },

  messageItem: {
    alignSelf: 'flex-start' as const,
    flexDirection: 'row' as const,
    gap: dims[2],
  },

  messageDivider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 1,
    marginTop: dims[4],
    opacity: 0.1,
  },

  profileSummaryContainer: {
    gap: dims[4],
    marginTop: dims[4],
  },

  profileHeading: {
    alignItems: 'center' as const,
    flexDirection: 'row' as const,
    gap: dims[2],
  },

  profileSectionDivider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 1,
    opacity: 0.2,
  },

  sectionGap: {
    gap: dims[3],
  },

  bulletPointContainer: {
    flexDirection: 'row' as const,
    gap: dims[1],
  },

  tagsContainer: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
  },

  tagBubble: {
    backgroundColor: colors.common.black_30,
    borderRadius: 100,
    marginBottom: dims[2],
    marginRight: dims[2],
    paddingHorizontal: dims[3],
    paddingVertical: dims[1],
  },

  datingIdeasContainer: {
    marginTop: dims[4],
  },

  datingIdeasDivider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 1.2,
    marginVertical: dims[4],
    opacity: 0.2,
  },

  defaultBubbleContainer: {
    alignSelf: 'flex-start' as const,
    borderRadius: borderRadii.md,
    borderWidth: 0.8,
    marginVertical: dims[1],
    maxWidth: '80%',
    paddingHorizontal: dims[3],
    paddingVertical: dims[2],
  },

  imageBubbleContainer: {
    alignSelf: 'flex-end' as const,
    backgroundColor: colors.someWhatBlack,
    borderBottomLeftRadius: borderRadii.md,
    borderBottomRightRadius: borderRadii.md,
    borderTopLeftRadius: borderRadii.md,
    marginVertical: dims[1],
    maxWidth: '75%',
    paddingHorizontal: dims[3],
    paddingVertical: dims[2],
  },

  imageWithCaption: {
    aspectRatio: 0.8,
    borderTopLeftRadius: borderRadii.md,
    borderTopRightRadius: borderRadii.md,
    width: '100%',
  },

  imageCaptionContainer: {
    borderBottomLeftRadius: borderRadii.md,
    borderBottomRightRadius: borderRadii.md,
    marginTop: dims[2],
  },

  // Chat input box styles
  inputBoxContainer: {
    marginTop: dims[3],
  },

  actionsScrollView: {
    marginTop: dims[6],
  },

  actionsPressable: {
    alignItems: 'center' as const,
    flexDirection: 'row' as const,
    paddingLeft: dims[4],
  },

  actionButton: {
    alignItems: 'center' as const,
    borderColor: colors.primary.blueShadesBlue_3,
    borderRadius: borderRadii.full,
    borderWidth: 1,
    flexDirection: 'row' as const,
    marginRight: dims[3],
    paddingHorizontal: dims[2],
    paddingVertical: dims[1.5],
  },

  inputFieldContainer: {
    alignItems: 'center' as const,
    backgroundColor: colors.background.white,
    borderColor: colors.divider.dividerWhiteDiv,
    borderWidth: 1,
    marginBottom: dims[3],
    marginHorizontal: dims[4],
    marginTop: dims[5],
    padding: dims[3],
  },

  inputFieldWithReply: {
    borderRadius: 20,
  },

  inputFieldWithoutReply: {
    borderRadius: 40,
  },

  replyBoxContainer: {
    alignItems: 'center' as const,
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii.md,
    flexDirection: 'row' as const,
    gap: dims[3],
    justifyContent: 'space-between' as const,
    padding: dims[3],
    width: '100%',
  },

  replyDivider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 1,
    marginVertical: dims[3],
    width: '100%',
  },

  textInputContainer: {
    alignItems: 'center' as const,
    flexDirection: 'row' as const,
    gap: dims[3],
  },

  sendButtonContainer: {
    height: dims[6],
    width: dims[6],
  },

  loadingIndicatorContainer: {
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingVertical: dims[3],
  },
});

// Helper function to get platform-specific styles
export const getPlatformSpecificStyles = (Platform: { OS: string }) => ({
  aiMessageGradient: {
    ...styles.aiMessageGradient,
    backgroundColor: colors.background.greyish,
  },
  blurView: {
    ...styles.blurView,
    intensity: Platform.OS === 'ios' ? 10 : 1,
  },
});

// Helper function to get dynamic styles based on coordinates
export const getDynamicCopyCopilotStyles = (
  coordinates: { pageY: number },
  copyCopilotChild: { messageType?: string }
) => ({
  copyCopilotContainer: {
    ...styles.copyCopilotContainer,
    top:
      copyCopilotChild?.messageType !== 'EXPLAIN_MESSAGE'
        ? Math.max(coordinates.pageY - 100, 0)
        : Math.max(coordinates.pageY - 50, 0),
  },
  copyCopilotMessageContainer: {
    ...styles.copyCopilotMessageContainer,
    top: Math.max(coordinates.pageY, 0),
  },
});

// Helper function to get retry button styles based on disabled state
export const getRetryButtonStyles = (isRetryDisabled: boolean) => ({
  retryButton: {
    ...styles.retryButton,
    borderColor: isRetryDisabled
      ? colors.typography.blueDisabled
      : colors.primary.yaleBlue,
  },
  retryButtonText: {
    ...styles.retryButtonText,
    color: isRetryDisabled
      ? colors.typography.blueDisabled
      : colors.primary.yaleBlue,
  },
});
