import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomSheetPrivacyLogo: { alignSelf: 'center', aspectRatio: 1, height: 92 },
  bottomSheetTextWrapper: {
    gap: dimensions[3],
  },
  bottomSheetTileIcon: { aspectRatio: 1, height: 20 },
  bottomSheetTipWrapper: {
    alignItems: 'center',
    backgroundColor: colors.cardGreenColor,
    borderColor: colors.darkGreen,
    borderRadius: 8,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    padding: 12,
  },
  bottomSheetWrapper: {
    gap: dimensions[7],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[2],
  },
  switchWrapper: {
    backgroundColor: colors.white,
    borderRadius: dimensions[5],
    elevation: 3,
    flex: 1,
    gap: 20,
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
  },
  tooltipText: { color: colors.shadyGreen, flex: 1 },
});

export default styles;
