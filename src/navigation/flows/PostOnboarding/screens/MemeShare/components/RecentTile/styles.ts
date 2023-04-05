import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  icon: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    height: dimensions[10],
    width: dimensions[10],
  },
  infoWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'column',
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
  selectedIcon: {
    aspectRatio: 1 / 1,
    borderColor: colors.lilacPurple,
    borderRadius: borderRadii.full,
    borderWidth: 1.6,
    height: dimensions[10],
    width: dimensions[10],
  },

  unselectedButton: {
    borderColor: colors.onyx,
    borderRadius: borderRadii.full,
    borderWidth: 2,
    color: colors.white,
    height: dimensions[4],
    position: 'absolute',
    right: 0,
    width: dimensions[4],
  },
  wrapper: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flex: 1,
    height: dimensions[9],
  },
});

export default styles;
