import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonText: {
    color: colors.typography.tDisabled,
  },
  buttonWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
  },
  container: {
    alignItems: 'center',
    backgroundColor: colors.red,
    flex: 1,
    justifyContent: 'center',
  },
  gradientBorder: {
    borderRadius: 12,
    padding: 3,
  },
  innerBox: {
    alignItems: 'center',
    backgroundColor: colors.common.transparent,
    borderRadius: 10,
    height: 200,
    justifyContent: 'center',
    width: 200,
  },
  pipe: {
    borderColor: colors.common.white + convertBase100ToHex(10),
    borderRadius: borderRadii.full,
    borderWidth: 1,
    height: dimensions[5],
  },

  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[6],
    justifyContent: 'space-between',
    width: '100%',
  },
});

export default styles;
