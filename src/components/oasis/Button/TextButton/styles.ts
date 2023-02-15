import { StyleSheet } from 'react-native';

import { borderRadii, dimensions } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: borderRadii['2xs'],
    gap: dimensions[1],
    justifyContent: 'center',
  },
});

export default styles;
