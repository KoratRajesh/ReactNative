import { BaseButton, Radio, ReportIcon, Show, StyledText } from '@components';
import { colors, dimensions, gridSystem } from '@foundation';
import { useFetchInitData } from '@hooks';
import { ReactNode, useState } from 'react';
import { ActivityIndicator, Pressable, View, StyleSheet } from 'react-native';

import { Props } from './types';

const ReportOptionsSheetContent = ({ onReport, reportedFromFlow }: Props) => {
  const [isDisabled, setIsDisabled] = useState(true);
  const [selectedReason, setSelectedReason] = useState('');

  const { data: reportReasons } = useFetchInitData({
    select: (initData) => {
      if (reportedFromFlow === 'chat') {
        return initData.reportProfile.chat.options;
      } else {
        return initData.reportProfile.match.options;
      }
    },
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
    const color = !isSelected
      ? colors._newColors.typography.onyx
      : colors._newColors.primary.yaleBlue;
    return (
      <Pressable key={reason} style={styles.reasons} onPress={selectReason}>
        <Radio isSelected={isSelected} />
        <StyledText style={{ color }} variant="b1-m">
          {reason}
        </StyledText>
      </Pressable>
    );
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <StyledText
          variant="h4"
          style={{
            color: colors._newColors.typography.vampireBlack,
          }}
        >
          Why are you reporting this profile?
        </StyledText>
      </View>
      <View style={styles.reasonsContainer}>{renderedReasons}</View>
      <View style={styles.reportButton}>
        <BaseButton
          isDisabled={isDisabled}
          label="Report profile"
          icon={
            <Show fallback={<ActivityIndicator />} when={!isDeleting}>
              <ReportIcon
                fillColor={colors._newColors.common.transparent}
                size={dimensions[4]}
                color={
                  isDisabled
                    ? colors._newColors.typography.tDisabled
                    : colors._newColors.common.white
                }
              />
            </Show>
          }
          onPress={submitHandler}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: { alignSelf: 'center' },
  reasons: {
    flexDirection: 'row',
    gap: dimensions[2],
    marginLeft: dimensions[4],
  },
  reasonsContainer: { gap: dimensions[5] },
  reportButton: { paddingHorizontal: gridSystem.nestedGrid.horizontalPadding },
  wrapper: {
    gap: dimensions[5],
    marginVertical: dimensions[3],
  },
});

export default ReportOptionsSheetContent;
