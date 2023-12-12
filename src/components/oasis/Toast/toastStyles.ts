import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  chatWrapper: {
    alignContent: 'center',
    alignItems: 'center',

    backgroundColor: colors.white,
    borderRadius: borderRadii.md,
    elevation: 4,
    flexDirection: 'row',

    gap: dimensions[3],
    marginHorizontal: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    width: Dimensions.get('window').width - dimensions[8],
  },
  image: {
    aspectRatio: 1 / 1,
    height: dimensions[7],
  },
  imageWrapper: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    aspectRatio: 1 / 1,
    justifyContent: 'center',
    width: dimensions[9],
  },
  infoText: { color: colors.white },
  infoWrapper: {
    backgroundColor: colors.blueTypo,
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  label: {
    color: colors.vampireBlack,
    // flex: 1,
  },
  limitWrapper: {
    alignItems: 'center',
    backgroundColor: colors.black,
    borderRadius: 4,
    flexDirection: 'row',
    marginHorizontal: dimensions[5],
    padding: dimensions[2],
  },
  schmoozedYouWrapper: {
    backgroundColor: colors.white,
    borderColor: colors.blueB1,
    borderRadius: borderRadii.sm,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 12,
    height: 88,
    justifyContent: 'center',
    marginHorizontal: dimensions[4],
    shadowColor: colors.black + convertBase100ToHex(40),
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
    alignContent: 'center',
    alignItems: 'center',

    backgroundColor: colors.white,
    borderRadius: borderRadii.sm,
    elevation: 4,
    flexDirection: 'row',

    gap: dimensions[3],
    marginHorizontal: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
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
    color: colors.tidalGreen,
  },
  undoWrapper: {
    alignItems: 'center',
    backgroundColor: colors.black,
    flexDirection: 'row',
    marginHorizontal: dimensions[5],
    padding: dimensions[2],
  },
  warningWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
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

    backgroundColor: colors.white,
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
