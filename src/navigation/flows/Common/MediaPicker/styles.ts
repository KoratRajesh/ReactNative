import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  captionBar: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
    height: 48,
    paddingHorizontal: dimensions[3],
  },
  closeButton: {
    backgroundColor: colors.common.black,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    padding: dimensions[1.5],
    transform: [{ scaleX: -1 }],
  },
  footer: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    flexDirection: 'row',
    gap: dimensions[3],
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[2],
    paddingTop: dimensions[2],
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    marginBottom: dimensions[3],
    paddingHorizontal: dimensions[4],
  },
  sendButton: {
    alignItems: 'center',
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  wrapper: {
    backgroundColor: colors.common.black,
    flex: 1,
  },
});

export default styles;
