import { dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  chip: {
    borderRadius: 12,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  gradient: {
    bottom: 0,
    height: '30%',
    position: 'absolute',
    width: '100%',
  },
  metaDataWrapper: {
    bottom: 8,
    gap: 4,
    left: 8,
    position: 'absolute',
  },
  stateGradient: {
    alignContent: 'center',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  wrapper: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: dimensions[4],
    margin: dimensions[1],
    overflow: 'hidden',
    width: (Dimensions.get('screen').width - 48) / 2,
  },
});

export default styles;
