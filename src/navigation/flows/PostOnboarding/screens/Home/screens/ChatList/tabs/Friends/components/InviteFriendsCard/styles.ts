import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex, DesignSystem } from '@utils';
const designSystem = new DesignSystem();
const screenWidth = designSystem.screenWidth;

const styles = StyleSheet.create({
  caption: { color: colors.typography.onyx },
  coin: {
    aspectRatio: 24 / 24.64,
    width: dimensions[6],
  },
  contentWrapper: {
    alignItems: 'center',
    gap: dimensions[6],
  },
  description: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  detailsWrapper: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  headerWrapper: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  image: {
    aspectRatio: 2,
    borderRadius: dimensions[3],
    width: screenWidth - 32 - 24,
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii['lg'],
    borderWidth: 0,
    gap: dimensions[6],
    marginHorizontal: dimensions[4],
    marginTop: 2,
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[3],
    shadowColor: colors.common.black + convertBase100ToHex(10),
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 5,
  },
});

export default styles;
