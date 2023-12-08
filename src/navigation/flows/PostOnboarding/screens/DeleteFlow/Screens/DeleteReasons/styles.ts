import { colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    marginBottom: dimensions[3],
    paddingHorizontal: 20,
  },
  imageWrapper: {
    height: dimensions[20],
    width: dimensions[23],
  },
  itemWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
    height: dimensions[20],
    marginVertical: dimensions[4],
    overflow: 'hidden',
    paddingRight: dimensions[3],
    shadowColor: colors.black,
    shadowOffset: {
      height: 4,
      width: 4,
    },
    shadowOpacity: 1,
    shadowRadius: 10,
  },
});

export default styles;
