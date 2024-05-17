import { colors, dimensions } from '@foundation';

import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    marginBottom: dimensions[3],
    marginLeft: 20,
  },
  imageWrapper: {
    height: dimensions[20],
    width: dimensions[23],
  },
  itemWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: 12,
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
    height: dimensions[20],
    marginLeft: 20,
    marginVertical: dimensions[2.5],

    paddingRight: dimensions[3],
    width: Dimensions.get('screen').width - 40,
  },
});

export default styles;
