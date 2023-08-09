import { BaseButton, Radio, ReportIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useFetchInitData } from '@hooks';
import { ReactNode, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';

const ReportPostBottomSheet = ({ onReport }: Props) => {
  const [isDisabled, setIsDisabled] = useState(true);
  const [selectedReason, setSelectedReason] = useState('');

  const { data: reportReasons } = useFetchInitData({
    select: (initData) => initData.reportPost,
  });

  const handleReasonSelect = (reason: string) => {
    setSelectedReason(reason);
    // if (DELETE_REASONS_MAP[reason]) {
    //   onExceptionalReasonSelect(reason);
    // } else {
    setIsDisabled(false);
    // }
  };
  const [isDeleting, setIsDeleting] = useState(false);
  const submitHandler = async () => {
    setIsDeleting(true);
    try {
      await onReport(selectedReason);
    } finally {
      setIsDeleting(false);
    }
  };

  const renderedReasons: ReactNode = reportReasons?.map((reason) => {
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
        <StyledText variant="b1-m">Why are you reporting this meme?</StyledText>
      </View>
      <View style={styles.reasonsContainer}>{renderedReasons}</View>
      <View style={styles.reportButton}>
        <BaseButton
          isDisabled={isDisabled}
          label="Report Meme"
          variant="white"
          icon={
            <Show fallback={<ActivityIndicator />} when={!isDeleting}>
              <ReportIcon
                color={isDisabled ? colors.dGray : colors.white}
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

export default ReportPostBottomSheet;
