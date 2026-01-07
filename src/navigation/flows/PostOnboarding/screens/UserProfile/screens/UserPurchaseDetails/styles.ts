import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const COLUMN_GAP = 12;
const CONTAINER_PADDING = (dimensions[5] + dimensions[4]) * 2;
const ITEM_WIDTH = (SCREEN_WIDTH - CONTAINER_PADDING - COLUMN_GAP) / 2;

const SHADOW_COLOR = '#82a6bf';
const CARD_COLOR = '#EEF5F9';

const styles = StyleSheet.create({
  activeTill: {
    color: colors.greenShades.gShadesGreen_3,
  },
  activeTillWrapper: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.greenShades.greenDull2,
    borderRadius: borderRadii.full,
    borderWidth: 0.8,
    paddingHorizontal: dimensions[2],
    paddingVertical: 1,
  },
  buttonWrapper: {
    alignSelf: 'center',
  },
  cardDetails: {
    gap: dimensions[4],
  },
  cardHeader: {
    alignSelf: 'center',
    height: 85,
    width: 112,
  },
  cardWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: dimensions[5],
    elevation: 2,
    gap: dimensions[5],
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[8],
    shadowColor: SHADOW_COLOR,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.32,
    shadowRadius: 8,
  },
  consumableCard: {
    backgroundColor: CARD_COLOR,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[2],
    width: ITEM_WIDTH,
  },
  consumableWrapper: {
    columnGap: COLUMN_GAP,
    flexDirection: 'row',
    flex: 1,
    flexWrap: 'wrap',
    rowGap: dimensions[3],
  },
  contentContainer: {
    paddingBottom: dimensions[10],
  },
  headerInfoWrap: {
    alignItems: 'center',
    gap: dimensions[5],
  },
  headerTextView: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  icon: {
    aspectRatio: 1,
    height: dimensions[8],
  },
  includes: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  infoIcon: { transform: [{ scaleY: -1 }] },
  itemLimitText: {
    color: colors.typography.onyx,
    flexWrap: 'wrap',
  },
  leftSpark: {
    aspectRatio: 1,
    bottom: 5,
    height: 12,
    left: 0,
    position: 'absolute',
  },
  rightSpark: {
    aspectRatio: 1,
    height: 20,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  text: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  textWrapper: {
    flex: 1,
    gap: dimensions[1],
  },
  tipWrapper: {
    alignItems: 'flex-start',
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: 8,
    flexDirection: 'row',
    gap: dimensions[2],
    marginTop: dimensions[3],
  },
  titleText: {
    color: colors.typography.vampireBlack,
  },
  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  tooltipText: { color: colors.typography.onyx, flex: 1 },
  topIcon: { alignSelf: 'center', aspectRatio: 1, height: 80, top: 5 },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
