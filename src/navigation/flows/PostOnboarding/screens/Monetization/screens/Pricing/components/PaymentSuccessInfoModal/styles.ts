import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.75,
  },
  balanceInfoView: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.greenShades.greenDull2,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thin,
    paddingHorizontal: dimensions[2],
    paddingVertical: 1,
  },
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
  closeButton: {
    alignSelf: 'flex-end',
    position: 'absolute',
    right: 16,
    top: 16,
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
    color: colors.greenShades.gShadesGreen_3,
    flex: 1,
  },
  infoWrap: { alignItems: 'center', gap: dimensions[6] },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[6],
  },
  message: { color: colors.typography.onyx, textAlign: 'center' },
  plusWrapper: {
    bottom: 24,
    position: 'absolute',
    right: -12,
    zIndex: 2,
  },
  textGroup: { gap: dimensions[2] },
  title: { color: colors.typography.vampireBlack, textAlign: 'center' },
  topInfoWrap: { alignItems: 'center', gap: dimensions[3] },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
