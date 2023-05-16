import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[5],
    justifyContent: 'space-between',
    position: 'relative',
  },
});

export default styles;
