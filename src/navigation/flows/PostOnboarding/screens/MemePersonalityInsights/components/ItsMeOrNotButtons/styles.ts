import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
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
    height: dimensions[11],
    justifyContent: 'center',
  },
  pipe: {
    backgroundColor: colors.common.white + convertBase100ToHex(10),
    borderColor: colors.common.white + convertBase100ToHex(10),
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    height: dimensions[5],
  },
  thatsMeWrap: {
    flex: 1,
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
