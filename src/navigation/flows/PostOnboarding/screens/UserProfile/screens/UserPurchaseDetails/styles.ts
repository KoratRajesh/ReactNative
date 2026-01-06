import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const SHADOW_COLOR = '#82a6bf';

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
  cardDetails: {
    flexDirection: 'column',
    gap: dimensions[4],
  },
  cardHeader: {
    aspectRatio: 1,
    height: dimensions[20],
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
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
    padding: dimensions[2],
  },
  consumableWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  headerInfoWrap: {
    alignItems: 'center',
    gap: dimensions[5],
  },
  headerTextView: {
    gap: dimensions[2],
  },
  premiumValidity: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[3],
  },
  text: {
    textAlign: 'center',
  },
  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  topIcon: { height: 100, width: 158 },
  twoXValidity: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    padding: dimensions[2],
  },
  validityWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[2],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
