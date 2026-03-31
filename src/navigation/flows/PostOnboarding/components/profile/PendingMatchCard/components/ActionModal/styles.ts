import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet, Dimensions } from 'react-native';
const height = Dimensions.get('screen').height;
const bg_color = '#062D47';

const styles = StyleSheet.create({
  actionButton: { flex: 1 },
  backgroundWrapper: StyleSheet.absoluteFillObject,
  balance: { color: colors.primary.yaleBlue },
  bgGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  bgOverlay: StyleSheet.absoluteFillObject,
  borderGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadii.sm,
  },
  btnWrapper: {
    alignItems: 'flex-end',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 28,
    paddingHorizontal: 30,
  },
  button: { borderRadius: borderRadii.full },
  buttonIcon: {
    aspectRatio: 1,
    width: 88,
  },
  buttonTitle: { color: colors.greenShades.gShadesGreen_8 },
  buttonWrap: {
    alignItems: 'center',
    backgroundColor: bg_color,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    margin: 1.2,
    padding: dimensions[2],
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  compSuperWrap: {
    borderRadius: borderRadii.lg,
    marginHorizontal: dimensions[5],
  },
  complimentIcon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  crossButton: {
    alignItems: 'center',
    alignSelf: 'center',
    aspectRatio: 1,
    backgroundColor: colors.common.black + convertBase100ToHex(32),
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.full,
    borderWidth: 1,
    height: dimensions[8],
    justifyContent: 'center',
  },
  floatingButtonIcon: {
    aspectRatio: 1,
    height: dimensions[6],
  },
  icon: { aspectRatio: 1, height: dimensions[6] },
  likeThisProfileText: {
    alignSelf: 'center',
    color: colors.primary.blueShadesBlue_9,
    fontFamily: GTMaruFont.Regular,
    fontSize: 10,
    letterSpacing: 1,
    lineHeight: 16,
  },
  makeImpressWrap: {
    borderRadius: borderRadii.md,
    gap: dimensions[4],
    overflow: 'hidden',
    padding: dimensions[3],
  },
  matchRecButtonsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[5],
    justifyContent: 'center',
  },
  matchRecWrap: {
    alignSelf: 'center',
    gap: 20,
  },
  optionBgGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadii.sm,
    opacity: 0.12,
  },
  pendingMatchRecWrap: {
    alignSelf: 'center',
    flexDirection: 'row',
  },
  pendingWrapper: {
    bottom: 0,
    height: Dimensions.get('window').height,
    justifyContent: 'flex-end',
    paddingBottom: 32,
    position: 'absolute',
    width: Dimensions.get('window').width,
  },
  pillButton: { borderRadius: borderRadii.full },
  pillButtonIcon: {
    height: 60,
    width: 158,
  },
  superbiveIcon: { aspectRatio: 1, height: dimensions[23] },
  supervibeBalance: {
    alignSelf: 'center',
    backgroundColor: colors.primary.blueShadesBlue_8,
    borderColor: colors.common.white,
    borderRadius: borderRadii.full,
    borderWidth: 2,
    height: 22,
    paddingHorizontal: 8,
    position: 'absolute',
    top: -6,
  },
  syButton: { aspectRatio: 140 / 80, height: 80 },
  syButtonIcon: {
    height: '100%',
    width: '100%',
  },
  useFreeAiText: {
    color: colors.greenShades.gShadesGreen_8,
  },
  useFreeAiView: {
    alignItems: 'center',
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
    justifyContent: 'center',
    overflow: 'hidden',
  },
  useFreeAiWrap: {
    borderRadius: borderRadii.full,
    height: dimensions[12],
    marginHorizontal: dimensions[9],
    marginVertical: dimensions[2],
    overflow: 'hidden',
    padding: 1.2,
  },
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
