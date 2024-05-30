import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  crossIcon: {
    alignSelf: 'center',
  },
  image: { height: 24, width: 20 },
  leftImageWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    aspectRatio: 1,
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 8,
    height: 32,
    justifyContent: 'center',
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 12,
    marginHorizontal: 20,
    padding: 12,
  },
});

export default styles;
