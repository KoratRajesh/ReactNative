import { Divider, PrimaryButton, Radio, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { memo, useState, useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { MatchMakerFeedbackReason } from '../types';

const REASONS: MatchMakerFeedbackReason[] = [
  "This doesn't sound like me",
  'I never said this',
  'This feels too personal to show',
  'Not useful for matching',
  'Others',
];

const ReasonItem = memo(
  ({
    reason,
    isSelected,
    onPress,
    isLast,
  }: {
    reason: MatchMakerFeedbackReason;
    isSelected: boolean;
    onPress: (reason: MatchMakerFeedbackReason) => void;
    isLast: boolean;
  }) => {
    return (
      <>
        <Pressable style={styles.reasonItem} onPress={() => onPress(reason)}>
          <Radio isSelected={isSelected} />
          <StyledText
            style={[
              styles.reasonText,
              isSelected ? styles.textSelected : styles.textUnselected,
            ]}
          >
            {reason}
          </StyledText>
        </Pressable>
        {!isLast && <Divider color={colors.divider.dividerWhiteDiv} />}
      </>
    );
  }
);

interface Props {
  onSelectReason: (reason: MatchMakerFeedbackReason) => void;
  isLoading?: boolean;
}

const MatchMakerFeedbackReasonSheet = ({
  onSelectReason,
  isLoading,
}: Props) => {
  const [selectedReason, setSelectedReason] =
    useState<MatchMakerFeedbackReason | null>(null);

  const handleSelect = useCallback((reason: MatchMakerFeedbackReason) => {
    setSelectedReason(reason);
  }, []);

  const handleSendFeedback = useCallback(() => {
    if (selectedReason) {
      onSelectReason(selectedReason);
    }
  }, [onSelectReason, selectedReason]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <FastImage
          source={require('@images/common/bot-riya.webp')}
          style={styles.avatar}
        />
        <StyledText variant="h4">Share feedback</StyledText>
      </View>
      <View>
        {REASONS.map((reason, index) => (
          <ReasonItem
            key={reason}
            isLast={index === REASONS.length - 1}
            isSelected={selectedReason === reason}
            reason={reason}
            onPress={handleSelect}
          />
        ))}
      </View>
      <PrimaryButton
        isDisabled={!selectedReason || isLoading}
        isLoading={isLoading}
        label="Send feedback"
        onPress={handleSendFeedback}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  avatar: { aspectRatio: 1, height: dimensions[6] },
  container: { gap: dimensions[3], paddingHorizontal: dimensions[5] },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    paddingTop: dimensions[2],
  },
  reasonItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingVertical: dimensions[4],
  },
  reasonText: { flex: 1 },
  textSelected: {
    color: colors.primary.yaleBlue,
  },
  textUnselected: {
    color: colors.typography.onyx,
  },
});

export default memo(MatchMakerFeedbackReasonSheet);
