import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
  stroke,
} from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addPersonality: {
    color: colors.common.white,
    textAlign: 'center',
  },
  addPersonalityWrap: {
    bottom: dimensions[3],
    color: colors.common.white,
    gap: dimensions[2],
    left: dimensions[3],
    position: 'absolute',
    right: dimensions[3],
    textAlign: 'center',
  },
  avatar: {
    aspectRatio: 1,
    borderColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    height: dimensions[5],
  },
  avatarRow: {
    flexDirection: 'row',
    width: 52,
  },
  bodyView: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.md,
    borderWidth: borderWidths.normal,
    gap: dimensions[5],
    padding: dimensions[4],
  },
  buttonWrap: {
    gap: dimensions[4],
  },
  contentContainerStyle: {
    paddingHorizontal: dimensions[11],
  },
  contentWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.md,
    flex: 1,
    gap: dimensions[3],
    paddingBottom: dimensions[5],
    paddingTop: dimensions[4],
  },
  deleteOptionText: { color: colors.semantics.cinnamonRed },
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: stroke['md'],
  },
  editIconWrap: {
    backgroundColor: colors.primary.yaleBlue,
    borderColor: colors.common.white,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    position: 'absolute',
    right: 4,
  },
  emptyInsight: {
    aspectRatio: 1.12,
    height: dimensions[60],
  },
  emptyInsightBg: {
    aspectRatio: 0.93,
    height: '100%',
    justifyContent: 'center',
    position: 'absolute',
  },
  emptyInsightBgImg: {
    borderRadius: borderRadii.sm,
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  emptyStateInfoWrap: {
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
  },
  emptyStateInsideWrap: {
    flexDirection: 'row',
  },
  emptyStateLottie: {
    alignSelf: 'center',
    height: 104,
    width: 72,
  },
  emptyStateWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.sm,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
  },
  headerButton: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.xs,
    borderWidth: borderWidths.thin,
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
    padding: dimensions[2],
  },
  headerWrapper: {
    gap: dimensions[2],
  },
  headingInfo: {
    color: colors.typography.vampireBlack,
  },
  headingText: {
    color: colors.typography.vampireBlack,
    paddingHorizontal: dimensions[4],
  },
  image: {
    borderRadius: borderRadii['sm'],
    flex: 1,
    overflow: 'hidden',
  },
  infoWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
  },
  menu: {
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  menuOption: {
    alignItems: 'center',
    paddingVertical: dimensions[4],
  },
  optionText: { color: colors.typography.vampireBlack },
  piLottie: {
    alignSelf: 'center',
    height: 110,
    position: 'absolute',
    top: 26,
    width: 140,
  },
  plusIcon: { alignSelf: 'center' },
  rowWrapper: { flexDirection: 'row', justifyContent: 'space-between' },
  seeWhat: {
    color: colors.typography.onyx,
  },
  sheetWrapper: {
    flexDirection: 'column',
    gap: dimensions[5],
    paddingBottom: dimensions[2],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[6],
  },
  subtitleText: { color: colors.typography.onyx },
  swipeToRevelButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    paddingVertical: dimensions[3],
  },
  swipeToRevelText: {
    color: colors.primary.yaleBlue,
  },
  textWrapper: { flexDirection: 'column', gap: 6 },
  tile: {
    borderRadius: borderRadii.lg,
    height: 280,
    marginRight: dimensions[3],
    overflow: 'hidden',
  },
  tileWrapper: {
    flex: 1,
    paddingLeft: dimensions[1],
    paddingTop: dimensions[2],
  },
  title: { color: colors.primary.yaleBlue },
  unlockedInfo: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[1],
    marginRight: 'auto',
    paddingHorizontal: dimensions[1.5],
    paddingVertical: dimensions[1],
  },
  unlockedText: {
    color: colors.typography.onyx,
  },
  wrapper: {
    gap: dimensions[5],
  },
});

export default styles;
