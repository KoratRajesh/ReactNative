import { JSX, memo, useCallback, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import {
  CallIcon,
  ChatIcon,
  CrossIcon,
  Divider,
  PrimaryButton,
  Radio,
  StyledText,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';

const REASONS = [
  { id: 1, title: "I'm busy & will talk later" },
  { id: 2, title: "I'm outside & can't talk right now" },
  { id: 3, title: 'I prefer texting' },
  { id: 4, title: "Riya doesn't speak my language" },
  { id: 5, title: 'Facing technical issues' },
];

type Props = {
  isVisible: boolean;
  primaryCtaPressed: (reason: string) => void;
  secondayCtaPressed: () => void;
  onClose: () => void;
  onTechnicalIssuePressed: () => void;
};

const CallDisconnectReasonBottomSheet = ({
  isVisible,
  primaryCtaPressed,
  secondayCtaPressed,
  onClose,
  onTechnicalIssuePressed,
}: Props) => {
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const getLabel = useCallback((selectedId: number | null) => {
    if (selectedId === null) return 'End call';
    switch (selectedId) {
      case 1:
        return 'Remind me later';
      case 2:
      case 3:
        return 'Chat with Riya';
      case 4:
      case 5:
      default:
        return 'End Call';
    }
  }, []);
  const getPrimaryButtonIcon = useCallback(
    (selectedId: number | null) => {
      if (!selectedId) return null;
      const label = getLabel(selectedId);
      if (label === 'End Call')
        return <CallIcon color={colors.semantics.cinnamonRed} />;
      if (label === 'Chat with Riya')
        return <ChatIcon color={colors.common.white} />;
      return null;
    },
    [getLabel]
  );
  return (
    <Modal
      statusBarTranslucent
      transparent
      animationType="slide"
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.keepTalking} onPress={onClose}>
          <View
            style={{
              borderWidth: 1,
              borderColor: colors.divider.dividerBlueDiv,
              padding: dimensions[1],
              borderRadius: borderRadii.full,
            }}
          >
            <CrossIcon color={colors.background.tidalGreen} />
          </View>
          <StyledText style={styles.keepTalkingLabel} variant="h4">
            Keep talking
          </StyledText>
        </Pressable>
        <View style={styles.sheet}>
          <StyledText style={styles.title} variant="h3">
            You are ending this call early. Let us know why?
          </StyledText>

          {REASONS.map((reason, index) => (
            <View key={reason.id}>
              <Pressable
                style={styles.row}
                onPress={() => {
                  if (reason.id === 5) {
                    onClose();
                    onTechnicalIssuePressed();
                    return;
                  }
                  setSelectedId(reason.id);
                }}
              >
                <Radio
                  color={
                    selectedId === reason.id
                      ? colors.background.tidalGreen
                      : undefined
                  }
                  isSelected={selectedId === reason.id}
                />
                <StyledText
                  variant="b1-m"
                  style={{
                    ...styles.reasonText,
                    color:
                      selectedId === reason.id
                        ? colors.background.tidalGreen
                        : colors.common.white,
                  }}
                >
                  {reason.title}
                </StyledText>
              </Pressable>
              {index < REASONS.length - 1 && (
                <Divider color={colors.divider.dividerBlueDiv} opacity={0.1} />
              )}
            </View>
          ))}
          <View style={{ marginTop: dimensions[8] }}>
            <PrimaryButton
              icon={getPrimaryButtonIcon(selectedId) as JSX.Element}
              isDisabled={selectedId === null}
              label={getLabel(selectedId) as string}
              textColor={
                selectedId !== null && getLabel(selectedId) === 'End Call'
                  ? colors.semantics.cinnamonRed
                  : undefined
              }
              variant={
                selectedId !== null && getLabel(selectedId) === 'End Call'
                  ? 'white'
                  : 'blueDim'
              }
              onPress={primaryCtaPressed.bind(
                null,
                REASONS.find((r) => r.id === selectedId)?.title ?? ''
              )}
            />
          </View>
          {getLabel(selectedId) !== 'End Call' && !!selectedId && (
            <StyledText
              style={{
                color: colors.semantics.cinnamonRedRed_1,
                textAlign: 'center',
                marginTop: dimensions[4],
              }}
              onPress={secondayCtaPressed}
            >
              End call
            </StyledText>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default memo(CallDisconnectReasonBottomSheet);

const styles = StyleSheet.create({
  keepTalking: {
    alignItems: 'center',
    marginBottom: dimensions[6],
  },

  keepTalkingLabel: {
    color: colors.typography.blueDisabled,
    marginTop: dimensions[2],
  },

  overlay: {
    alignItems: 'center',
    backgroundColor: colors.background.modalBackground,
    flex: 1,
    justifyContent: 'flex-end',
  },
  reasonText: {
    color: colors.common.white,
    flex: 1,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingVertical: dimensions[5],
  },
  sheet: {
    alignSelf: 'stretch',
    backgroundColor: colors.primary.blueShadesBlue_0,
    borderTopLeftRadius: borderRadii['2xl'],
    borderTopRightRadius: borderRadii['2xl'],
    paddingBottom: dimensions[10],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[6],
  },
  title: {
    color: colors.common.white,
    marginBottom: dimensions[4],
  },
});
