import { colors, dimensions, gridSystem } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardDetails: {
    flexDirection: 'column',
    gap: dimensions[3],
  },
  cardHeader: {
    alignItems: 'center',
    gap: dimensions[8],
  },
  cardWrapper: {
    backgroundColor: colors.paleBlue,
    borderRadius: dimensions[5],
    gap: dimensions[5],
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[8],
  },
  consumableCard: {
    backgroundColor: colors.blueL5,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
    maxWidth: (Dimensions.get('screen').width - (20 + 16 + 10) * 2) * 0.5,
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
    backgroundColor: colors.white,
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
  topIcon: { aspectRatio: 1, height: 120 },
  twoXValidity: {
    alignItems: 'center',
    backgroundColor: colors.blueL5,
    padding: dimensions[2],
  },
  validityWrapper: {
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
