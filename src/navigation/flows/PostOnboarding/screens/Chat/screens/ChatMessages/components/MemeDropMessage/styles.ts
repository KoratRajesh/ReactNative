import { Dimensions, StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  descriptionImage: {
    height: dimensions[8],
    marginHorizontal: dimensions[2],
    width: dimensions[8],
  },
  descriptionWrapper: {
    alignItems: 'center',
    backgroundColor: colors.chillGrey2,
    borderRadius: dimensions[2],
    flex: 1,
    flexDirection: 'row',
    height: dimensions[11],
    marginBottom: dimensions[2],

    marginHorizontal: dimensions[2],
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: dimensions[2],
    margin: dimensions[2],
    paddingHorizontal: dimensions[2],
    width: Dimensions.get('screen').width - dimensions[18],
  },
  wrapper: {
    backgroundColor: colors.white,
    borderRadius: dimensions[4],
    flexDirection: 'column',
    justifyContent: 'center',
    marginBottom: dimensions[1],
    marginHorizontal: dimensions[1],
    marginTop: dimensions[3],
  },
});

export default styles;
