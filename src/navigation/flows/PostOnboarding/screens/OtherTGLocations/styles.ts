import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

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
  infoWrap: {
    gap: dimensions[3],
  },
  locationIcon: {
    aspectRatio: 1,
    width: dimensions[20],
  },
  subInfoText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[6],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
