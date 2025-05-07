import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  header: {
    marginBottom: dimensions[3],
  },
  titleText: { alignSelf: 'center', marginBottom: dimensions[3] },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
