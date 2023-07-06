import { Dimensions, StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const TEXT_COLOR = '#0F5E92';
const MENU_COLOR = '#EDF6FD';

const styles = StyleSheet.create({
  gif: {
    ...StyleSheet.absoluteFillObject,
  },
  menuWrapper: {
    backgroundColor: MENU_COLOR,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[8],
  },
  text: {
    color: TEXT_COLOR,
    textAlign: 'center',
  },
  textWrapper: {
    backgroundColor: colors.white + convertBase100ToHex(95),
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
