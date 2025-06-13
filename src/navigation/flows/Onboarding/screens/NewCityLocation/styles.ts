import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bottomInfo: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[2],
    marginHorizontal: dimensions[5],
    padding: dimensions[3],
  },
  bottomInfoText: {
    color: colors.typography.onyx,
    paddingLeft: dimensions[6.5],
  },
  bottomWrapper: {
    bottom: 0,
    gap: dimensions[5],
    left: 0,
    position: 'absolute',
    right: 0,
  },
  buttonWrapper: {
    backgroundColor: colors.common.white,
    minHeight: dimensions[13],
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[4],
  },
  contentText: {
    alignItems: 'center',
    gap: dimensions[3],
  },
  description: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  highlightInfoText: {
    color: colors.theme.cta,
  },
  infoIcon: {
    left: dimensions[3],
    position: 'absolute',
    top: dimensions[3.5],
  },
  infoText: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  locationIcon: {
    aspectRatio: 1,
    width: dimensions[20],
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[5],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
