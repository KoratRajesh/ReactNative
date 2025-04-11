import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  floatingButton: {
    backgroundColor: colors.background.tidalGreen,
    borderBottomLeftRadius: dimensions[4],
    borderTopStartRadius: dimensions[4],
    bottom: dimensions[7],
    paddingLeft: dimensions[1],
    paddingRight: dimensions[3],
    paddingVertical: dimensions[1],
    position: 'absolute',
    right: 0,
  },
  floatingButtonIcon: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: dimensions[8],
  },
  linearGradient: {
    alignItems: 'center',
    aspectRatio: 1,
    borderRadius: dimensions[3],
    height: dimensions[15],
    justifyContent: 'center',
  },
});

export { styles };
