import { View, StyleSheet, Pressable, Modal } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { StyledText, CrossIcon, ViewOnceIcon } from '@components';
import FastImage from '@d11/react-native-fast-image';

const ViewOnceNudge = ({
  isVisible,
  onClose,
}: {
  isVisible: boolean;
  onClose: () => void;
}) => {
  return (
    <Modal
      statusBarTranslucent
      transparent
      animationType="fade"
      visible={isVisible}
    >
      <View style={styles.wrapper}>
        <Pressable style={styles.bgWrapper} onPress={onClose} />
        <View style={styles.container}>
          <Pressable style={styles.closeButton} onPress={onClose}>
            <CrossIcon color={colors.primary.yaleBlue} size={24} />
          </Pressable>
          <View style={styles.iconContainer}>
            <ViewOnceIcon size={48} />
          </View>
          <StyledText style={styles.title} variant="h2">
            {`Send photos as “View once”`}
          </StyledText>
          <View style={styles.bulletContainer}>
            <View style={styles.bulletRow}>
              <View style={styles.bullet} />
              <StyledText style={styles.bulletText}>
                {`The photo disappears after it’s opened`}
              </StyledText>
            </View>
            <View style={styles.bulletRow}>
              <View style={styles.bullet} />
              <StyledText style={styles.bulletText}>
                {`Others can’t save, share, copy, or screenshot it`}
              </StyledText>
            </View>
          </View>
        </View>
        <FastImage
          source={require('@images/interventions/tooltip.webp')}
          style={styles.tooltip}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.75,
  },
  bullet: {
    backgroundColor: colors.typography.onyx,
    borderRadius: 3,
    height: 6,
    marginTop: 8,
    width: 6,
  },
  bulletContainer: {
    gap: dimensions[4],
    width: '100%',
  },
  bulletRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  bulletText: {
    color: colors.typography.onyx,
    flex: 1,
    lineHeight: 22,
  },
  closeButton: {
    padding: 4,
    position: 'absolute',
    right: 16,
    top: 16,
  },
  container: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[6],
    overflow: 'hidden',
    padding: dimensions[8],
    paddingBottom: dimensions[6],
  },
  iconContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    aspectRatio: 1,
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 36,
    height: 72,
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
  },
  tooltip: {
    aspectRatio: 1,
    bottom: dimensions[15],
    height: 20,
    position: 'absolute',
    right: 80,
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[18],
    paddingHorizontal: dimensions[4],
  },
});

export default ViewOnceNudge;
