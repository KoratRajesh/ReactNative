import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  iMessageImage: {
    height: dimensions[5],
    marginLeft: dimensions[2],
    width: dimensions[5],
  },
  navBar: {
    alignItems: 'center',
    flexDirection: 'row',
    marginHorizontal: dimensions[5],
    marginVertical: dimensions[2],
  },
  shareText: {
    marginLeft: dimensions[2],
  },
});

export default styles;
