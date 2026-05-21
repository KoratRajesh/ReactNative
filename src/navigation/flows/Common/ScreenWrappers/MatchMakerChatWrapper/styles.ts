import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const aiBubbleColor = '#213443';
const styles = StyleSheet.create({
  aiBubble: {
    backgroundColor: aiBubbleColor,
    borderTopLeftRadius: 0,
  },
  aiContainer: {
    alignItems: 'flex-start',
  },
  analysingPreferenceView: {
    alignItems: 'center',
    backgroundColor: colors.typography.vampireBlack,
    borderRadius: 16,
    overflow: 'hidden',
    padding: 16,
    width: '100%',
  },
  avatar: {
    borderRadius: borderRadii.full,
    height: dimensions[5],
    width: dimensions[5],
  },
  bgImage: {
    aspectRatio: 1.36,
    left: 0,
    opacity: 0.7,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  bgOverlay: StyleSheet.absoluteFillObject,
  bgWrap: StyleSheet.absoluteFillObject,
  botTriangleContainer: {
    left: 10,
    position: 'absolute',
    top: 0,
    zIndex: 1,
  },
  bubble: {
    borderRadius: borderRadii.md,
    gap: dimensions[1],
    maxWidth: '88%',
    padding: dimensions[3],
  },
  bubbleContainer: {
    marginVertical: dimensions[2],
    paddingHorizontal: dimensions[5],
    width: '100%',
  },
  bubbleHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  chatEndText: {
    color: colors.typography.onyx,
    paddingVertical: dimensions[2],
    textAlign: 'center',
    width: '100%',
  },
  chatInputWrapper: {
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[2],
    width: '100%',
  },
  closeButton: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    height: dimensions[8],
    justifyContent: 'center',
  },
  confirmationModal: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[6],
  },
  confirmationOption: {
    paddingVertical: dimensions[2],
  },
  confirmationOptionText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  confirmationOptions: {
    gap: dimensions[1],
  },
  confirmationTitle: {
    textAlign: 'center',
  },
  contentContainerStyle: { paddingBottom: dimensions[2] },
  curatingLottie: {
    height: dimensions[16],
    width: '100%',
  },
  divider: {
    backgroundColor: colors.typography.tDisabled,
    height: 1.2,
    opacity: 0.16,
  },
  footer: {
    flexDirection: 'row',
  },
  footerIconWrap: {
    paddingTop: 2.5,
  },
  footerInfoWrap: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  footerText: {
    color: colors.typography.tDisabled,
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingBottom: dimensions[2],
  },
  headerIcon: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.common.white + convertBase100ToHex(20),
    borderRadius: borderRadii.full,
    borderWidth: 1,
    height: dimensions[8],
    justifyContent: 'center',
  },
  headerTitle: {
    color: colors.divider.dividerGreenDiv,
    flex: 1,
    letterSpacing: 1,
    paddingBottom: dimensions[1],
  },
  headerTitleWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  headerView: {
    backgroundColor: colors.common.black + convertBase100ToHex(50),
    borderRadius: borderRadii.lg,
    gap: dimensions[2],
    marginBottom: dimensions[3],
    marginHorizontal: dimensions[5],
    padding: dimensions[5],
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    marginBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  inputActions: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  listWrapper: {
    flex: 1,
  },
  overlay: {
    backgroundColor: colors.primary.blueShadesBlue_0,
    opacity: 0.5,
    ...StyleSheet.absoluteFillObject,
  },
  sendButton: {
    alignSelf: 'center',
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    justifyContent: 'center',
    padding: dimensions[3],
  },
  senderName: {
    color: colors.background.tidalGreen,
  },
  successContentWrap: { alignItems: 'center', gap: dimensions[8] },
  successLottie: {
    aspectRatio: 1,
    height: dimensions[25],
  },
  successOverlay: {
    gap: dimensions[8],
    paddingHorizontal: dimensions[5],
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  thinkingContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    marginHorizontal: dimensions[5],
    marginTop: dimensions[2],
  },
  thinkingText: {
    color: colors.typography.blueDisabled_2,
  },
  title: { color: colors.common.white, flex: 1 },
  userBubble: {
    backgroundColor: colors.typography.vampireBlack,
    borderTopRightRadius: 0,
  },
  userContainer: {
    alignItems: 'flex-end',
  },
  userTriangleContainer: {
    position: 'absolute',
    right: 10,
    top: 0,
    transform: [{ scaleX: -1 }],
    zIndex: 1,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
