import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const SHADOW_COLOR = '#82a6bf';

const styles = StyleSheet.create({
  cardDetails: {
    flexDirection: 'column',
    gap: dimensions[4],
  },
  cardHeader: {
    alignItems: 'center',
    gap: dimensions[8],
  },
  cardWrapper: {
    backgroundColor: colors._newColors.common.white,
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
    backgroundColor: colors._newColors.primary.blueShadesBlue_10,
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
  headerTextView: {
    flexDirection: 'column',
    gap: dimensions[2],
  },
  premiumValidity: {
    alignItems: 'center',
    backgroundColor: colors._newColors.primary.blueShadesBlue_10,
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[3],
  },
  text: {
    textAlign: 'center',
  },
  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
  },
  topIcon: { height: 120, width: 158 },
  twoXValidity: {
    alignItems: 'center',
    backgroundColor: colors._newColors.others.blueL5,
    padding: dimensions[2],
  },
  validityWrapper: {
    backgroundColor: colors._newColors.primary.blueShadesBlue_10,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[2],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[6],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
});

export default styles;
