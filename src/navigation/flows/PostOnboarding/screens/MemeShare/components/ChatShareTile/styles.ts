import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  icon: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    height: dimensions[9],
    width: dimensions[9],
  },
  infoWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'column',
    flex: 1,
    marginLeft: dimensions[3],
  },
  selectedButton: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.aquamarineGreen,
    borderRadius: borderRadii['full'],
    height: dimensions[4],
    justifyContent: 'center',
    position: 'absolute',
    right: 0,
    width: dimensions[4],
  },

  unselectedButton: {
    borderColor: colors.onyx,
    borderRadius: borderRadii.full,
    borderWidth: 2,
    color: colors.white,
    height: dimensions[4],
    position: 'absolute',
    right: 0,
    top: dimensions[3],
    width: dimensions[4],
  },
  wrapper: {
    alignItems: 'flex-start',

    flexDirection: 'row',
    flex: 1,
    height: dimensions[9],
    marginHorizontal: dimensions[4],
    marginVertical: dimensions[1],
  },
});

export default styles;
