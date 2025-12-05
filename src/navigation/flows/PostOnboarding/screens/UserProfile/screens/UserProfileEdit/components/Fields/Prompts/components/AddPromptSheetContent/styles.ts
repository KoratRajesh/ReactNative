import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';

const styles = StyleSheet.create({
  aiWrapper: {
    borderRadius: borderRadii.lg + 1,
    overflow: 'hidden',
    padding: 1.2,
  },
  aiWrapperInside: {
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderRadius: borderRadii.lg,
  },
  bgWrap: StyleSheet.absoluteFillObject,
  container: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: 12,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 12,
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  description: {
    color: colors.typography.onyx,
  },
  divider: {
    backgroundColor: colors.divider.dividerGreenDiv,
    height: 1.2,
    marginHorizontal: dimensions[3],
    marginVertical: dimensions[1],
  },
  footerButton: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingVertical: 4,
  },
  header: {
    textAlign: 'center',
  },
  heading: {
    color: colors.typography.vampireBlack,
  },
  iconContainer: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    width: 36,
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
    width: '100%',
  },
  improveWithaiTetx: {
    color: colors.background.tidalGreen,
    fontFamily: GTMaruFont.Medium,
    fontSize: 10,
    letterSpacing: 1,
    lineHeight: 14,
  },
  text: { color: colors.primary.yaleBlue },
  textContainer: {
    flex: 1,
    gap: 4,
    justifyContent: 'center',
  },
  wrapperContainer: {
    alignContent: 'center',
    alignItems: 'center',
    gap: 20,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
});

export default styles;
