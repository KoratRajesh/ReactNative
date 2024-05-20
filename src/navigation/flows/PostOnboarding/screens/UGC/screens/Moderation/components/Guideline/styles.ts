import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: { aspectRatio: 1, width: 20 },
  imageWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[2],
    padding: dimensions[1.5],
  },
  text: {
    flexWrap: 'wrap',
    flex: 1,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.primary.blueShadesBlue_10,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[3],
    marginBottom: dimensions[2],
    padding: dimensions[3],
  },
});

export { styles };
