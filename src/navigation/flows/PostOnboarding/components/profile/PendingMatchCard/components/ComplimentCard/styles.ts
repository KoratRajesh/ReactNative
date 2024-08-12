import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  complimentText: {
    flex: 1,
    flexWrap: 'wrap',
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
  wrapper: {
    // backgroundColor: colors.primary.blueShadesBlue_10,
    flexDirection: 'column',
    gap: dimensions[3],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[4],
  },
});

export default styles;
