import { colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    paddingTop: dimensions[5],
  },
  headerTitle: { color: colors.typography.vampireBlack },
  headerTitleWrapper: {
    elevation: 5,
    paddingHorizontal: dimensions[5],
    shadowColor: colors.common.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  image: {
    aspectRatio: 0.96,
    borderColor: colors.monoVariants.chillGrey_3,
    width: '100%',
  },
  wrapper: {
    flex: 1,
    paddingBottom: dimensions[2],
  },
});

export default styles;
