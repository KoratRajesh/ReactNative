import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const bgColor = '#193132';
const styles = StyleSheet.create({
  balanceInfoView: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.greenShades.greenDull2,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thin,
    paddingHorizontal: dimensions[2],
    paddingVertical: 1,
  },
  bgWrapper: StyleSheet.absoluteFillObject,
  blackText: { color: colors.common.black, textAlign: 'center' },
  bottomInfoWrap: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.greenShades.matchRecCard,
    borderRadius: borderRadii.xs,
    borderWidth: 1,
    flexDirection: 'row',
    gap: dimensions[2],
    marginTop: dimensions[6],
    padding: dimensions[2],
  },
  bottomViewInside: {
    alignItems: 'center',
    backgroundColor: colors.common.white + convertBase100ToHex(6),
    borderRadius: borderRadii.lg,
    gap: dimensions[7],
    overflow: 'hidden',
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[10],
  },
  bottomViewWrap: {
    bottom: 0,
    gap: dimensions[5],
    left: 0,
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[8],
    position: 'absolute',
    right: 0,
  },
  btnWrap: {
    width: '100%',
  },
  centerContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  footerButton: {
    paddingTop: dimensions[5],
  },
  iconGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  iconListWrap: { position: 'relative' },
  image: {
    aspectRatio: 1,
    height: dimensions[20],
    marginRight: 6,
  },
  infoIcon: {
    alignSelf: 'flex-start',
    transform: [{ scaleY: -1 }],
  },
  infoText: {
    color: colors.typography.tDisabled,
    textAlign: 'center',
  },
  infoWrap: { alignItems: 'center', gap: dimensions[6] },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    bottom: 0,
    gap: dimensions[2],
    left: 0,
    marginHorizontal: dimensions[5],
    marginVertical: dimensions[8],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[6],
    position: 'absolute',
    right: 0,
  },
  lottie: {
    aspectRatio: 1,
    height: dimensions[25],
  },
  message: { color: colors.typography.onyx, textAlign: 'center' },
  plusWrapper: {
    bottom: 24,
    position: 'absolute',
    right: -12,
    zIndex: 2,
  },
  productIcon: { height: dimensions[11], width: 59 },
  productIconWrap: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: bgColor,
    borderRadius: borderRadii.full,
    height: dimensions[25],
    justifyContent: 'center',
  },
  rays: {
    opacity: 0.6,
    ...StyleSheet.absoluteFillObject,
    top: -180,
  },
  textGroup: { gap: dimensions[2] },
  title: { color: colors.typography.vampireBlack, textAlign: 'center' },
  topInfoWrap: { alignItems: 'center', gap: dimensions[3] },
  whiteText: { color: colors.common.white, textAlign: 'center' },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[8],
  },
});

export default styles;
