import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  card: {
    borderRadius: dimensions[4],
    flexDirection: 'column',
    gap: dimensions[3],
    padding: dimensions[3],
  },
  cardTitle: {
    color: colors.white,
    textAlign: 'center',
  },
  consumable: {
    alignItems: 'center',
    backgroundColor: colors.monetizationBG1,
    borderRadius: dimensions[3],
    flex: 1,
    gap: dimensions[2],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  consumableTitle: {
    color: colors.white,
    textAlign: 'center',
  },
  consumablesView: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  consumablesWrapper: {
    gap: dimensions[2],
  },
  extraMemes: {
    alignItems: 'center',
    borderRadius: 12,
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  icon: {
    aspectRatio: 1,
    height: dimensions[11],
  },
});

export default styles;
