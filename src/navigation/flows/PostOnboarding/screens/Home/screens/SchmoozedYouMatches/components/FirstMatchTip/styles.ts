import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  crossIcon: { alignItems: 'center', bottom: 4, justifyContent: 'center' },
  image: { height: 24, width: 20 },
  leftImageWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    aspectRatio: 1,
    backgroundColor: colors._newColors.common.white,
    borderRadius: 8,
    height: 32,
    justifyContent: 'center',
  },
  wrapper: {
    backgroundColor: colors.blueL5,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 12,
    marginHorizontal: 20,
    padding: 12,
  },
});

export default styles;
