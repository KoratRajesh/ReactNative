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
    position: 'absolute',
    right: 0,
  },
  container: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: dimensions[5],
    marginHorizontal: dimensions[5],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[2],
  },
  image: {
    aspectRatio: 0.83,
    marginTop: dimensions[13],
    width: '100%',
  },
  text: { textAlign: 'center' },
  wrapper: { flex: 1, justifyContent: 'flex-end' },
});

export default styles;
