import { ReactNode, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { BaseButton, DeleteIcon, Radio, Show, StyledText } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { useFetchInitData } from '@hooks';

const ReasonsBottomSheetContent = ({
  onExceptionalReasonSelect,
  onSubmit,
}: Props) => {
  const [isDisabled, setIsDisabled] = useState(true);
  const [selectedReason, setSelectedReason] = useState('');
  const { data: deleteReasons } = useFetchInitData({
    select: (data) => data.deleteProfile,
  });

  const reasons = deleteReasons?.options.map(
    (reason) => Object.keys(reason)[0]
  );
  console.log(reasons);

  const handleReasonSelect = (reason: Record<string, boolean>) => {
    console.log(reason);
    const [key, value] = Object.entries(reason)[0];
    setSelectedReason(key);
    if (value) {
      onExceptionalReasonSelect(key);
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

  const renderedReasons: ReactNode = deleteReasons?.options?.map((reason) => {
    const reasonText = Object.keys(reason)[0];
    const selectReason = () => handleReasonSelect(reason);
    const isSelected = selectedReason === reasonText;
    return (
      <Pressable key={reasonText} style={styles.reasons} onPress={selectReason}>
        <Radio isSelected={isSelected} />
        <StyledText variant="b1">{reasonText}</StyledText>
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
