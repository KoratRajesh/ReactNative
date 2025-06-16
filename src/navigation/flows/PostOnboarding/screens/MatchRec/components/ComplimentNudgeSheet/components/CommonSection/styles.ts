import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: {
    borderRadius: dimensions[1],
    width: dimensions[11],
  },
  text: {
    alignSelf: 'center',
    color: colors.typography.onyx,
    flex: 1,
  },
  wrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: dimensions[2],
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[3],
  },
});

export default styles;
