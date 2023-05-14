import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';
const imageCommon = {
  height: dimensions[10],
  width: dimensions[10],
  borderRadius: dimensions[10] / 2,
};
const styles = StyleSheet.create({
  imageSelected: {
    ...imageCommon,
    borderColor: colors.lilacPurpleLight,
    borderWidth: 1.5,
  },
  imageUnSelected: { ...imageCommon },
  innerShadowStyles: {
    backgroundColor: colors.aquamarineGreen,
    position: 'absolute',
    right: -2,
    top: -6,
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'column',
    justifyContent: 'center',
    paddingRight: dimensions[2.5],
  },
});

export default styles;
