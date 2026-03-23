import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Dimensions, Platform, StyleSheet } from 'react-native';

const borderColor = '#494D51';
const bgColor = '#282D33';

const ITEM_WIDTH = Dimensions.get('screen').width - (dimensions[8] + 3.2);
export default StyleSheet.create({
  actionButtons: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    marginLeft: 'auto',
  },
  captionContainer: {
    backgroundColor: bgColor,
    borderColor: borderColor,
    borderRadius: borderRadii.xs,
    borderWidth: borderWidths.normal,
    marginBottom: Platform.OS === 'ios' ? 34 : 0,
    marginHorizontal: dimensions[3],
    padding: dimensions[2],
  },
  checkCircle: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_6,
    borderRadius: 14,
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  closeButton: {
    backgroundColor: colors.common.black,
    borderColor: colors.primary.blueShadesBlue_1,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    padding: dimensions[2],
  },
  container: {
    backgroundColor: colors.common.black,
    flex: 1,
  },
  controlsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: dimensions[4],
  },
  deleteBadge: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    position: 'absolute',
    width: '100%',
  },
  divider: {
    alignSelf: 'center',
    backgroundColor: colors.divider.dividerBlueDiv,
    height: dimensions[4],
    width: 1.6,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  headerText: {
    color: colors.typography.tDisabled,
    flex: 1,
  },
  input: {
    color: colors.common.white,
    flex: 1,
    fontFamily: 'GT-Maru-Regular',
    fontSize: 14,
    lineHeight: 19,
    padding: 0,
  },
  leftArrow: {
    padding: 4,
    paddingHorizontal: 6,
    transform: [{ rotate: '180deg' }],
  },
  miniView: {
    paddingVertical: dimensions[2],
  },
  pageIndicator: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  pageIndicatorText: {
    color: colors.typography.onyx,
    fontSize: 12,
    fontWeight: '500',
  },
  pageInfoInside: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.primary.blueShadesBlue_8,
    borderRadius: borderRadii.full,
    borderWidth: 1,
    flexDirection: 'row',
    gap: dimensions[1],
  },
  pageInfoWrap: {
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
  },
  prevNextWrap: {
    padding: dimensions[1],
  },
  previewContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingBottom: dimensions[2],
    paddingHorizontal: dimensions[4],
  },
  previewImage: {
    borderRadius: 12,
    height: '100%',
    width: '100%',
  },
  remainingCount: {
    color: colors.typography.blueDisabled_2,
    position: 'absolute',
    right: dimensions[3],
    textAlign: 'center',
    top: dimensions[2],
    width: 24,
  },
  retryButton: {
    backgroundColor: colors.common.black,
    borderRadius: 20,
    borderWidth: 1,
    paddingLeft: 4,
    paddingRight: 6,
    paddingVertical: 4,
  },
  rightArrow: {
    padding: 4,
    paddingHorizontal: 6,
  },
  saveButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  saveText: { color: colors.background.tidalGreen },
  selectedThumbnail: {
    borderColor: colors.typography.tDisabled,
    borderWidth: 1.2,
  },
  shimmerLottie: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 10,
    top: 0,
  },
  textInputWrapper: {
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
    width: ITEM_WIDTH,
  },
  thumbnail: {
    borderRadius: 8,
    height: '100%',
    width: '100%',
  },
  thumbnailList: {
    gap: dimensions[2],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[4],
  },
  thumbnailWrapper: {
    borderRadius: 8,
    flex: 1,
  },
});
