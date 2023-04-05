import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  iMessageImage: {
    height: dimensions[5],

    marginHorizontal: dimensions[2],
    width: dimensions[5],
  },
  navBar: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: dimensions[3],
    marginTop: dimensions[4],
  },
  shareText: {
    marginLeft: dimensions[2],
  },
  wrapper: { paddingHorizontal: dimensions[4] },
});

export default styles;
