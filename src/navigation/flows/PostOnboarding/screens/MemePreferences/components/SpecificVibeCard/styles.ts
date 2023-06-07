import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  cardWrapper: {
    backgroundColor: colors.white,
    borderRadius: dimensions[3],
    gap: dimensions[3],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[2],
    paddingTop: dimensions[2],
  },
  gif: {
    borderRadius: dimensions[2],
    height: dimensions[28],
    width: dimensions[36],
  },
});

export { styles };
