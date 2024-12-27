import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionIcon: { aspectRatio: 1, height: 16 },
  actionWrapper: {
    alignItems: 'center',
    borderBottomWidth: 0,
    borderTopLeftRadius: dimensions[4],
    borderTopRightRadius: dimensions[4],
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    overflow: 'hidden',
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
  complimentView: {
    borderBottomLeftRadius: dimensions[4],
    borderBottomRightRadius: dimensions[4],
    borderBottomWidth: 1.2,
    borderLeftWidth: 1.2,
    borderRightWidth: 1.2,
    // justifyContent: 'center',
  },
  heartDivider: {
    alignSelf: 'center',
    height: 4,
    marginBottom: dimensions[5],
    width: dimensions[40],
  },
  innerActionRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
  },
  lottie: {
    height: dimensions[15],
    position: 'absolute',
    width: '100%',
    zIndex: 2,
  },
  schmoozedYouBadge: {
    aspectRatio: 1 / 1,
    height: dimensions[25],
  },
});

export default styles;
