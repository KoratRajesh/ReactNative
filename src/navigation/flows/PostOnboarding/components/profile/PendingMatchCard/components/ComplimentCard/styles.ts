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
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  title: {
    marginTop: 20,
  },
  wrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderBottomLeftRadius: dimensions[5],
    borderBottomRightRadius: dimensions[5],
    flexDirection: 'column',
    gap: dimensions[3],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
});

export default styles;
