import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    marginBottom: 12,
    paddingHorizontal: dimensions[5],
  },
  text: { textAlign: 'center' },
  welcomeText: { marginBottom: dimensions[3] },
});

export default styles;
