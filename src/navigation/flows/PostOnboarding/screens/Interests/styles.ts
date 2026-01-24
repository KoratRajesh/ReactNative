import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  backButton: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.primary.blueShadesBlue_2,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    justifyContent: 'center',
    marginLeft: dimensions[5],
    width: dimensions[8],
    zIndex: 2,
  },
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  buttonWrapper: {
    backgroundColor: colors.background.white,
    elevation: 4,
    gap: 8,
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[3],
    paddingLeft: 20,
    paddingTop: dimensions[3],
    shadowColor: colors.common.black,
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 0.1,
  },
  exicitedDoge: {
    aspectRatio: 1,
    height: dimensions[20],
  },
  insideWrap: {
    flex: 1,
  },
  insideWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    marginLeft: dimensions[13],
    marginRight: dimensions[5],
    marginTop: dimensions[5],
    overflow: 'hidden',
    position: 'absolute',
    zIndex: 2,
  },
  interestsList: {
    backgroundColor: colors.background.arcticBlue,
    borderTopLeftRadius: borderRadii.lg,
    borderTopRightRadius: borderRadii.lg,
    flex: 1,
    paddingHorizontal: dimensions[5],
  },
  interestsListContent: {
    gap: dimensions[5],
    paddingVertical: dimensions[5],
  },
  letsGetText: {
    backgroundColor:
      colors.greenShades.gShadesGreen_10 + convertBase100ToHex(10),
    borderBottomLeftRadius: 0,
    borderRadius: 12,
    color: colors.background.arcticBlue,
    flex: 1,
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  letsGetTextWrap: {
    alignItems: 'flex-end',
    flexDirection: 'row',
  },
  letsGetWrap: {
    flex: 1,
    top: -8,
    zIndex: 3,
  },
  loaderWrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  lottie: { aspectRatio: 1, height: dimensions[15] },
  selectedCount: {
    color: colors.typography.typoSecondary,
    textAlign: 'center',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[15],
  },
});

export default styles;
