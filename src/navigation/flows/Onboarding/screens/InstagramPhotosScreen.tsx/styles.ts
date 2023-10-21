import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'flex-start',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: dimensions[3],
  },

  wrapper: {
    alignItems: 'center',
    flexDirection: 'column',
    flex: 1,

    gap: dimensions[4],
    paddingTop: dimensions[5],
  },
});

export default styles;
