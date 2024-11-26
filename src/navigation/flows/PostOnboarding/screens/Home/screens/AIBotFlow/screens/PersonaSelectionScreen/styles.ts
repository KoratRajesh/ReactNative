import { borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  aiOptionWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: 12,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 12,
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
  backBtn: {
    left: 0,
    paddingBottom: dimensions[5],
    paddingLeft: dimensions[5],
    paddingTop: dimensions[10],
    position: 'absolute',
    right: 0,
    top: 0,
  },
  beta: {
    alignSelf: 'center',
    backgroundColor: colors.semantics.cosmicYellowYellow_1,
    borderRadius: 16,
    bottom: -14,
    padding: 4,
    position: 'absolute',
  },
  botIcon: {
    height: 80,
    overflow: 'visible',
    width: 80,
  },
  botIconWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    flex: 1,
    gap: 20,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  logoWrapper: {
    // backgroundColor: colors.primary.blueShadesBlue_10,
    // borderRadius: borderRadii['full'],
    overflow: 'hidden',
    // padding: dimensions[2],
  },
  optionLogo: {
    aspectRatio: 1,
    height: dimensions[11],
  },
  personaSetter: {
    color: colors.typography.vampireBlack,
    marginBottom: 8,
    marginTop: 12,
    textAlign: 'center',
  },
  textWrapper: {
    flex: 1,
    gap: 4,
    justifyContent: 'center',
  },
  unreadDot: {
    backgroundColor: colors.semantics.cinnamonRed,
    borderColor: colors.background.tidalGreen,
    borderRadius: borderRadii['full'],
    borderWidth: 1.6,
    height: dimensions[3],
    position: 'absolute',
    right: -3,
    top: -3,
    width: dimensions[3],
  },
});

export default styles;
