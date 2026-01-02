import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  greenInfo: {
    color: colors.greenShades.gShadesGreen_3,
    textAlign: 'center',
  },
  image: { alignSelf: 'center', aspectRatio: 1, height: dimensions[20] },
  infoWrap: {
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderColor: colors.divider.dividerGreenDiv,
    borderRadius: 8,
    borderWidth: 1.2,
    padding: 12,
    width: '100%',
  },
  insideWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[7],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  subtitle: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  textGroup: {
    gap: dimensions[2],
  },
  title: {
    textAlign: 'center',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[7],
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export { styles };
