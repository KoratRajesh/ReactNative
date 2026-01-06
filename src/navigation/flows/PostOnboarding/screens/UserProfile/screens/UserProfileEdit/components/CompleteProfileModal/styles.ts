import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderRadius: borderRadii['full'],
    height: 36,
  },
  bgWrap: StyleSheet.absoluteFillObject,
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    flex: 1,
    opacity: 0.7,
  },
  gradientBg: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadii.lg + 1,
  },
  headerWrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    padding: 8,
  },
  iconWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  improveWithAiList: {
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderRadius: borderRadii.lg,
    paddingHorizontal: 12,
  },
  improveWithAiListWrap: {
    padding: 1.2,
  },
  improveWithAiTopView: {
    alignItems: 'center',
    borderTopLeftRadius: borderRadii.lg,
    borderTopRightRadius: borderRadii.lg,
    height: 42,
    left: 0,
    overflow: 'hidden',
    paddingTop: 6,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  improveWithAiWrap: {
    marginBottom: 8,
    paddingTop: 24,
  },
  improveWithaiTetx: {
    color: colors.background.tidalGreen,
    fontFamily: GTMaruFont.Regular,
    fontSize: 10,
    letterSpacing: 1,
    lineHeight: 14,
  },
  infoInsideWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  infoText: { color: colors.typography.vampireBlack },
  infoWrapper: { flex: 1, gap: 4 },
  innerWrapper: {
    alignSelf: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 20,
    gap: 12,
    maxHeight: '75%',
    paddingHorizontal: 16,
    paddingTop: 16,
    width: '100%',
  },
  leadingIcon: {
    height: 16,
    width: 16,
  },
  rowWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    marginVertical: 16,
  },
  subText: { color: colors.typography.onyx },
  textView: {
    gap: 4,
  },
  titleText: {
    color: colors.typography.vampireBlack,
    flex: 1,
  },
  updated: {
    color: colors.greenShades.gShadesGreen_4,
  },
  updatedWrap: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.greenShades.gShadesGreen_9,
    borderRadius: borderRadii.full,
    borderWidth: 0.8,
    padding: 4,
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
