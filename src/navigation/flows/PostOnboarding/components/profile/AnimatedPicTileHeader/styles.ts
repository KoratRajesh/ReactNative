import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionIcon: { aspectRatio: 1, height: 24 },
  actionWrapper: {
    alignItems: 'center',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    paddingVertical: 12,
  },
  actionWrapperBlue: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
  },
  actionWrapperGreen: {
    backgroundColor: colors.greenShades.matchRecCard,
    borderColor: colors.greenShades.greenDull2,
  },
  bottomSheetContent: {
    alignItems: 'center',
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[3],
  },
  bottomSheetDescription: {
    color: colors.common.black,
    textAlign: 'center',
  },
  bottomSheetTextWrapper: {
    alignItems: 'center',
    gap: dimensions[3],
    justifyContent: 'center',
  },

  schmoozedYouBadge: {
    aspectRatio: 1 / 1,
    height: dimensions[25],
  },
});

export default styles;
