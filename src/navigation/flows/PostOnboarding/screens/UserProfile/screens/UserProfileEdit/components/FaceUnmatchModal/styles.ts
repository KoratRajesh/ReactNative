import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet, Dimensions } from 'react-native';

const width = Dimensions.get('window').width;

const styles = StyleSheet.create({
  danger: {
    aspectRatio: 1,
    bottom: 10,
    height: 20,
    position: 'absolute',
    right: width / 4 + 10,
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 120,
  },
  infoIcon: { transform: [{ scaleY: -1 }] },
  text: {
    textAlign: 'center',
  },
  textContainer: { gap: dimensions[3] },
  tipWrapper: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.greenShades.greenDull2,
    borderRadius: 8,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[3],
  },
  tooltipText: { color: colors.greenShades.gShadesGreen_3, flex: 1 },
  wrapper: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
});

export default styles;
