import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  header: {
    gap: dimensions[5],
    paddingVertical: dimensions[4],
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
    paddingBottom: dimensions[4],
  },
});

export default styles;
