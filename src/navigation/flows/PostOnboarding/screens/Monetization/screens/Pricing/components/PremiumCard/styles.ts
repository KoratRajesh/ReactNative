import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
const bg_color = 'rgba(255,255,255,0.06)';
const styles = StyleSheet.create({
  card: {
    borderRadius: dimensions[4],
    flexDirection: 'column',
    gap: dimensions[2],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[3],
  },
  cardTitle: {
    color: colors.tidalGreen,
    textAlign: 'center',
  },
  consumable: {
    alignItems: 'center',
    backgroundColor: bg_color,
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
    gap: dimensions[3],
  },
  consumablesWrapper: {
    gap: dimensions[3],
  },
  doodle: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.5,
  },
  extraMemes: {
    alignItems: 'center',
    backgroundColor: bg_color,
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
