import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  buttonsWrapper: {
    backgroundColor: colors.common.white + convertBase100ToHex(10),
    borderRadius: borderRadii.sm,
    overflow: 'hidden',
    paddingHorizontal: dimensions[6],
    paddingVertical: dimensions[3],
  },
  contentWrapper: {
    alignItems: 'center',
    gap: dimensions[15],
    padding: dimensions[5],
  },
  footer: {
    bottom: 0,
    left: 0,
    padding: dimensions[5],
    paddingTop: 12,
    position: 'absolute',
    right: 0,
  },
  infoText: {
    color: colors.typography.tDisabled,
    textAlign: 'center',
  },
  infoTextWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  insideWrapper: {
    alignItems: 'center',
    gap: dimensions[8],
  },
  title: {
    color: colors.primary.blueShadesBlue_10,
    textAlign: 'center',
  },
  titleImage: {
    aspectRatio: 260 / 40,
    height: 40,
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    overflow: 'hidden',
  },
});

export default styles;
