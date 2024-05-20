import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  imageWrapper: {
    aspectRatio: 1 / 1,
    width: dimensions[8],
  },
  infoText: { color: colors._newColors.common.white },
  infoWrapper: {
    borderRadius: dimensions[1],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  label: {
    color: colors._newColors.typography.vampireBlack,
  },
  limitWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.black,
    borderRadius: 4,
    flexDirection: 'row',
    marginHorizontal: dimensions[5],
    padding: dimensions[2],
  },
  schmoozedYouWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderColor: colors._newColors.divider.dividerBlueDiv,
    borderRadius: borderRadii.sm,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 12,
    height: 88,
    justifyContent: 'center',
    marginHorizontal: dimensions[4],
    shadowColor: colors._newColors.common.black + convertBase100ToHex(40),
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

    backgroundColor: colors._newColors.common.white,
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
    color: colors._newColors.background.tidalGreen,
  },
  undoWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.black,
    flexDirection: 'row',
    marginHorizontal: dimensions[5],
    padding: dimensions[2],
  },
  warningWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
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

    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[3],
    // height: 60,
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
