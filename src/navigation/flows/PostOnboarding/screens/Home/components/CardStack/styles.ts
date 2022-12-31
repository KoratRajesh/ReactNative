import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  scaledCardWrapper: {
    height: '100%',
    padding: dimensions[0.5],
    position: 'absolute',
    width: '100%',
  },
  wrapper: {
    flex: 1,
    paddingBottom: dimensions[4],
  },
});

export { styles };
