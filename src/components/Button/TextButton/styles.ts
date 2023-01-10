import { StyleSheet } from 'react-native';

import { borderRadii, dimensions } from '@foundation';

const styles = StyleSheet.create({
  container: { alignItems: 'center' },
  wrapper: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: borderRadii['2xs'],
    height: dimensions[7],
    justifyContent: 'center',
  },
});

export default styles;
