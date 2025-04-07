import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  infoText: { paddingHorizontal: dimensions[10], textAlign: 'center' },
  learningText: { color: colors.common.white, textAlign: 'center' },
  wrapper: { alignItems: 'center', flex: 1, justifyContent: 'center' },
});

export default styles;
