import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet, Dimensions } from 'react-native';
const height = Dimensions.get('screen').height;
const bg_color = '#062D47';

const styles = StyleSheet.create({
  backgroundWrapper: StyleSheet.absoluteFillObject,
  bgGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  borderGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadii.sm,
  },
  btnWrapper: {
    alignItems: 'flex-end',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 32,
    paddingHorizontal: 32,
  },
  buttonTitle: { color: colors.greenShades.gShadesGreen_8 },
  buttonWrap: {
    backgroundColor: bg_color,
    borderRadius: borderRadii.sm,
    gap: dimensions[4],
    margin: 1.2,
    padding: dimensions[2],
    width: dimensions[30],
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  compSuperWrap: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[2],
    marginBottom: 68,
    marginLeft: 'auto',
    marginRight: dimensions[4],
    padding: dimensions[2],
  },
  floatingButton: {
    backgroundColor: colors.typography.vampireBlack,
    borderBottomLeftRadius: dimensions[4],
    borderTopStartRadius: dimensions[4],
    bottom: 0,
    paddingLeft: dimensions[1],
    paddingRight: dimensions[3],
    paddingVertical: dimensions[1],
    position: 'absolute',
    right: 0,
  },
  floatingButtonIcon: {
    aspectRatio: 1,
    height: dimensions[6],
  },
  icon: { aspectRatio: 1, height: dimensions[6] },
  makeImpressWrap: {
    borderRadius: borderRadii.md,
    gap: dimensions[2],
    overflow: 'hidden',
    paddingBottom: dimensions[2],
    paddingHorizontal: dimensions[2],
    paddingTop: dimensions[3],
  },
  menuIcon: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.common.white,
    borderRadius: dimensions[3],
    height: dimensions[15],
    justifyContent: 'center',
  },
  optionBgGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadii.sm,
    opacity: 0.12,
  },
  pendingMatchRecWrap: {
    paddingBottom: 16,
    width: '100%',
  },
  pendingWrapper: {
    bottom: 0,
    height: Dimensions.get('window').height,
    justifyContent: 'flex-end',
    paddingBottom: 32,
    position: 'absolute',
    width: Dimensions.get('window').width,
  },
  superbiveIcon: { aspectRatio: 1, height: dimensions[23] },
  wrapper: {
    bottom: 0,
    height: height * 0.3,
    justifyContent: 'flex-end',
    paddingBottom: 32,
    position: 'absolute',
    width: '100%',
  },
});

export { styles };
