import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  textAreaWrap: {
    gap: 20,
    paddingHorizontal: 20,
  },
  wrapper: {
    flex: 1,
    paddingTop: dimensions[30],
  },
});

export default styles;
