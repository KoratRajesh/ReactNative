import { colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    paddingTop: dimensions[5],
  },
  headerTitle: { color: colors.typography.vampireBlack },
  headerTitleWrapper: {
    paddingHorizontal: dimensions[5],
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
