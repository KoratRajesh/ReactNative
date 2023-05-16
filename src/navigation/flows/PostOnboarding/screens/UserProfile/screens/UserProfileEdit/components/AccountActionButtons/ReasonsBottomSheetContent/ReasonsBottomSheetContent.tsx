import { ReactNode, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import Constants from 'expo-constants';

import { BaseButton, DeleteIcon, Radio, Show, StyledText } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const DELETE_REASONS_MAP: Record<string, boolean> =
  Constants.expoConfig?.extra?.deleteReasonsMap;
const DELETE_REASONS = Object.keys(DELETE_REASONS_MAP);

const ReasonsBottomSheetContent = ({
  onExceptionalReasonSelect,
  onSubmit,
}: Props) => {
  const [isDisabled, setIsDisabled] = useState(true);
  const [selectedReason, setSelectedReason] = useState('');

  const handleReasonSelect = (reason: string) => {
    setSelectedReason(reason);
    if (DELETE_REASONS_MAP[reason]) {
      onExceptionalReasonSelect(reason);
    } else {
      setIsDisabled(false);
    }
  };
  const [isDeleting, setIsDeleting] = useState(false);
  const submitHandler = async () => {
    setIsDeleting(true);
    try {
      await onSubmit(selectedReason);
    } finally {
      setIsDeleting(false);
    }
  };

  const renderedReasons: ReactNode = DELETE_REASONS.map((reason) => {
    const selectReason = () => handleReasonSelect(reason);
    const isSelected = selectedReason === reason;
    return (
      <Pressable key={reason} style={styles.reasons} onPress={selectReason}>
        <Radio isSelected={isSelected} />
        <StyledText variant="b1">{reason}</StyledText>
      </Pressable>
    );
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <StyledText variant="b1-m">
          Why are you deleting your account?
        </StyledText>
      </View>
      <View style={styles.reasonsContainer}>{renderedReasons}</View>
      <View style={styles.deleteButton}>
        <BaseButton
          contentColor={colors.cinnabarRed}
          isDisabled={isDisabled}
          label="Delete my account"
          icon={
            <Show fallback={<ActivityIndicator />} when={!isDeleting}>
              <DeleteIcon
                color={isDisabled ? colors.dGray : colors.cinnabarRed}
                fillColor={colors.transparent}
                size={dimensions[4]}
              />
            </Show>
          }
          onPress={submitHandler}
        />
      </View>
    </View>
  );
};

export default ReasonsBottomSheetContent;
