import { StyleSheet } from 'react-native';

import { borderRadii, dimensions } from '@foundation';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
    width: '100%',
  },
  headingWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[3],
  },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    //flex: 1,
    height: dimensions[9],
    width: 36,
  },
});

export default styles;
