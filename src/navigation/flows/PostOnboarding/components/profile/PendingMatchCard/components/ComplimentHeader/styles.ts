import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  complimentIcon: {
    aspectRatio: 1,
    height: dimensions[3.5],
  },
  countBg: {
    borderRadius: borderRadii.lg,
    ...StyleSheet.absoluteFillObject,
  },
  countText: {
    color: colors.background.tidalGreen,
  },
  countView: {
    alignItems: 'center',
    borderRadius: borderRadii.lg,
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    overflow: 'hidden',
    padding: dimensions[2],
  },
  headerWrapper: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    elevation: 4,
    flexDirection: 'row',
    gap: dimensions[1],
    paddingBottom: dimensions[3],
    paddingLeft: dimensions[4],
    shadowColor: colors.common.black + convertBase100ToHex(50),
    shadowOffset: {
      height: 2,
      width: 2,
    },
    shadowOpacity: 0.1,
    zIndex: 3,
  },
});

export default styles;
