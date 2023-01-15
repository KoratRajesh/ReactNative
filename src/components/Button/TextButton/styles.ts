import { StyleSheet } from 'react-native';

import { borderRadii } from '@foundation';

const styles = StyleSheet.create({
  container: { alignItems: 'center' },
  wrapper: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: borderRadii['2xs'],
    justifyContent: 'center',
  },
});

export default styles;
