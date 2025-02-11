import { dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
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
