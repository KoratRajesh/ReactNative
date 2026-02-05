import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionIcon: { aspectRatio: 1, height: 16 },
  actionWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    overflow: 'hidden',
    paddingVertical: dimensions[3],
  },
  actionWrapperBlue: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerWhiteDiv,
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
    paddingBottom: dimensions[3],
  },
  heartDivider: {
    alignSelf: 'center',
    height: 4,
    marginBottom: dimensions[5],
    width: dimensions[40],
  },
  iceBreaker: {
    height: 40,
    position: 'absolute',
    right: 12,
    top: -16,
    width: 34,
  },
  innerActionRow: {
    alignItems: 'center',
    flex: 1,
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
