import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  floatingButton: {
    aspectRatio: 1,
    borderRadius: dimensions[3],
    bottom: dimensions[7],
    height: dimensions[15],
    justifyContent: 'center',
    position: 'absolute',
    right: 20,
  },
  floatingButtonIcon: {
    alignSelf: 'center',
    aspectRatio: 1 / 1,
    height: dimensions[8],
  },
  linearGradient: {
    alignItems: 'center',
    borderRadius: dimensions[3],
    flex: 1,
    justifyContent: 'center',
  },
});

export { styles };
