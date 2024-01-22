import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  innerWrapper: { flex: 1, marginBottom: 32, marginTop: 16 },
  scrollView: {
    alignItems: 'center',
    marginRight: 50,
    paddingLeft: 20,
  },
  wrapper: {
    backgroundColor: colors.black,
    flex: 1,
  },
});

export default styles;
