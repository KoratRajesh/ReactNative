import { StyleSheet } from 'react-native';
import { colors } from '@foundation';

const styles = StyleSheet.create({
  cross: { alignSelf: 'center' },
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 1.2,
    width: '100%',
  },
  iconImage: {
    height: 40,
    width: 40,
  },
  innerWrapper: {
    flexDirection: 'row',
    gap: 12,
  },
  text: { color: colors.typography.vampireBlack, flex: 1, textAlign: 'center' },
  wrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 12,
    gap: 12,
    justifyContent: 'center',
    marginHorizontal: 20,
    marginVertical: 12,
    padding: 8,
  },
});

export default styles;
