import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  complimentText: {
    flex: 1,
    flexWrap: 'wrap',
  },
  image: {
    borderRadius: dimensions[1.5],
    height: dimensions[16],
  },
  innerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  promptWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    paddingRight: dimensions[4],
  },
  wrapper: {
    // backgroundColor: colors.red,
    flexDirection: 'column',
    gap: dimensions[3],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[4],
  },
});

export default styles;
