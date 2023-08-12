import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  complimentText: {
    flex: 1,
    flexWrap: 'wrap',
  },
  iceBreaker: {
    height: dimensions[14],
    position: 'absolute',
    right: 10,
    top: 20,
    width: dimensions[10.5],
  },
  image: {
    borderRadius: dimensions[1.5],
    height: dimensions[11],
  },
  innerWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  title: {
    marginTop: 20,
  },
  wrapper: {
    backgroundColor: colors.blueL5,
    borderBottomLeftRadius: dimensions[5],
    borderBottomRightRadius: dimensions[5],
    bottom: 20,
    flexDirection: 'column',
    flex: 1,
    gap: dimensions[3],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
});

export default styles;
