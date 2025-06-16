import { StyleSheet } from 'react-native';
import { colors } from '@foundation';

const styles = StyleSheet.create({
  imageWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 50,
    height: 100,
    padding: 12,
    width: 100,
  },
  wrapper: {
    alignContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    flex: 1,
    gap: 28,
    justifyContent: 'center',
  },
});

export default styles;
