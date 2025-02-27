import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors.common.white,
    bottom: 0,
    left: 0,
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
    right: 0,
  },
  container: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: dimensions[5],
    marginHorizontal: dimensions[5],
    padding: dimensions[3],
  },
  image: {
    aspectRatio: 335 / 304,
    marginBottom: dimensions[8],
    marginTop: dimensions[17],
    width: '100%',
  },
  imageWrapper: { paddingHorizontal: 20 },
  text: { textAlign: 'center' },
  wrapper: { flex: 1, justifyContent: 'flex-end' },
});

export default styles;
