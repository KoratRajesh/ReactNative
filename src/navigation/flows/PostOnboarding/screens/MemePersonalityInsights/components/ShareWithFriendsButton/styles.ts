import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonText: {
    color: colors.common.white,
  },
  buttonWrapper: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.typography.vampireBlack,
    borderColor: colors.typography.blueDisabled_2,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    padding: dimensions[3],
  },
  pipe: {
    borderColor: colors.common.white + convertBase100ToHex(10),
    borderRadius: borderRadii.full,
    borderWidth: 1,
    height: dimensions[5],
  },
});

export default styles;
