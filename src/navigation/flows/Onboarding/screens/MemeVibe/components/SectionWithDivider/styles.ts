import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  seedsWrapper: {
    columnGap: dimensions[4],
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: dimensions[3],
  },
  title: {
    marginBottom: dimensions[3],
    marginTop: dimensions[5],
  },
});

export default styles;
