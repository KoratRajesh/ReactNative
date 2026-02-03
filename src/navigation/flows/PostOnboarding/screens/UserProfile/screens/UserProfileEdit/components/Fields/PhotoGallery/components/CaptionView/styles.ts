import { borderRadii, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const bgColor = '#E1ECBF';
const styles = StyleSheet.create({
  botIcon: {
    backgroundColor: bgColor,
    borderRadius: borderRadii.lg,
    padding: 4,
  },
  emptyWrapper: {
    borderColor: colors.greenShades.matchRecCard,
    borderWidth: 1,
  },
  insideWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  insideWrap2: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    paddingLeft: 4,
  },
  text: { color: colors.greenShades.gShadesGreen_3, flex: 1 },
  wrapper: {
    backgroundColor: colors.greenShades.gShadesGreen_9,
    borderRadius: borderRadii.md,
    bottom: 6,
    gap: 6,
    left: 6,
    padding: 6,
    position: 'absolute',
    right: 6,
  },
});

export default styles;
