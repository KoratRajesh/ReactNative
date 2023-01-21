import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  bulletsWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: dimensions[2.5],
  },
  tile: { position: 'relative' },
  wrapper: { overflow: 'visible' },
});

export default styles;
