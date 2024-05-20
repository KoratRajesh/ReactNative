import { Dimensions, StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  gif: {
    ...StyleSheet.absoluteFillObject,
  },
  menuWrapper: {
    backgroundColor: colors._newColors.others.blueL5,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[8],
  },
  text: {
    color: colors._newColors.primary.yaleBlue,
    textAlign: 'center',
  },
  textWrapper: {
    backgroundColor: colors._newColors.common.white + convertBase100ToHex(95),
    borderRadius: borderRadii['sm'],
    marginBottom: Dimensions.get('screen').height * 0.5,
    marginHorizontal: gridSystem.screenGrid.horizontalPadding,
    padding: dimensions[2],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[2],
    justifyContent: 'flex-end',
  },
});

export default styles;
