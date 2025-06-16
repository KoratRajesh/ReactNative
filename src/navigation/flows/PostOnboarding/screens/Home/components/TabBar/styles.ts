import { StyleSheet } from 'react-native';
import { dimensions } from '@foundation';

const BUTTON_HEIGHT = dimensions[13];

const styles = StyleSheet.create({
  iconButton: {
    alignItems: 'center',
    aspectRatio: 1,
    height: 24,
    width: 24,
  },
  iconsWrapper: {
    flexDirection: 'row',
    height: BUTTON_HEIGHT,
    justifyContent: 'space-between',
    top: 10,
  },
  tabBar: {
    paddingHorizontal: 32,

    paddingTop: dimensions[0.5],
    zIndex: 0,
  },
});

export default styles;
