import { colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';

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
    backgroundColor: colors.cardColor,
    borderRadius: 12,
    elevation: 5,
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
    height: dimensions[20],
    marginLeft: 20,
    marginVertical: dimensions[2.5],

    paddingRight: dimensions[3],
    shadowColor: colors.black + convertBase100ToHex(16),
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 2,
    width: Dimensions.get('screen').width - 40,
  },
});

export default styles;
