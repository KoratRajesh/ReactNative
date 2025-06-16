import { StyleSheet } from 'react-native';
import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  aiInfoText: {
    alignItems: 'center',
    bottom: 80,
    flexDirection: 'row',
    gap: 8,
    left: 20,
    position: 'absolute',
    right: 20,
  },
  aiPromptContainer: {
    paddingHorizontal: 20,
  },
  header: {
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  textAreaContainer: {
    zIndex: 3,
  },
  textAreaWrap: {
    gap: 16,
    paddingHorizontal: 20,
  },
  wrapper: {
    flex: 1,
    paddingTop: dimensions[30],
  },
});

export default styles;
