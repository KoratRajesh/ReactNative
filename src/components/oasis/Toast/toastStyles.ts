import { Dimensions, StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  imageWrapper: {
    aspectRatio: 1 / 1,
    width: dimensions[8],
  },
  infoIcon: {
    height: dimensions[4],
    width: dimensions[4],
  },
  infoIconText: {
    color: colors.common.white,
  },
  infoIconWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.typography.vampireBlack,
    borderRadius: borderRadii['xs'],
    flexDirection: 'row',
    gap: dimensions[2],
    marginHorizontal: dimensions[4],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  infoText: { color: colors.common.white },
  infoTextWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.typography.vampireBlack,
    borderRadius: borderRadii['xs'],
    marginHorizontal: dimensions[4],
    marginTop: dimensions[2],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  infoWrapper: {
    borderRadius: dimensions[1],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  label: {
    color: colors.typography.vampireBlack,
  },
  limitWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    borderRadius: 4,
    flexDirection: 'row',
    marginHorizontal: dimensions[5],
    padding: dimensions[2],
  },
  previewButton: {
    marginLeft: 'auto',
    padding: 4,
  },
  previewInfoText: { color: colors.common.white, flex: 1 },
  previewWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.xs,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
    marginHorizontal: dimensions[5],
    padding: dimensions[2],
  },
  roundButton: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.full,
    justifyContent: 'center',
    padding: 2,
  },
  schmoozedYouWrapper: {
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.sm,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    marginHorizontal: dimensions[4],
    shadowColor: colors.common.black + convertBase100ToHex(40),
    shadowOffset: {
      height: 2,
      width: 0,
    },
    shadowRadius: 4,
    width: Dimensions.get('window').width - dimensions[8],
  },
  successImage: {
    aspectRatio: 1 / 1,
    height: dimensions[8],
  },
  successWrapper: {
    alignItems: 'center',

    backgroundColor: colors.common.white,
    borderRadius: borderRadii.sm,
    elevation: 4,
    flexDirection: 'row',

    gap: dimensions[3],
    marginHorizontal: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[4],
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    width: Dimensions.get('window').width - dimensions[8],
  },
  undoButton: {
    marginLeft: 'auto',
    padding: 4,
  },
  undoText: {
    color: colors.background.tidalGreen,
  },
  undoWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    flexDirection: 'row',
    marginHorizontal: dimensions[5],
    padding: dimensions[2],
  },
  warningWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.sm,
    elevation: 5,
    flexDirection: 'row',
    gap: dimensions[3],
    marginHorizontal: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    width: Dimensions.get('window').width - dimensions[8],
  },
  wrapper: {
    alignContent: 'center',
    alignItems: 'center',

    backgroundColor: colors.common.white,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[3],
    marginHorizontal: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    width: Dimensions.get('window').width - dimensions[8],
  },
});

export default styles;
