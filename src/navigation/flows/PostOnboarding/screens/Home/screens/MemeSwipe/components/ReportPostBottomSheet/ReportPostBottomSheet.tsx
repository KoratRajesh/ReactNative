import {
  BaseButton,
  BottomSheet,
  BottomSheetRef,
  Radio,
  ReportIcon,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useFetchInitData, useMemeSeedsQuery } from '@hooks';
import { ReactNode, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { NavigationProp } from '../../types';

import EditMemeVibeSheet from '../EditMemeVibeSheet';
import { useNavigation } from '@react-navigation/native';
import { PreferenceTypes } from '@navigation/flows/PostOnboarding/screens/Preferences/types';

const RiskyReasons = [
  'Hurts my sentiments',
  'Hate speech or symbols',
  'Inappropriate or disturbing content',
];

const ReportPostBottomSheet = ({
  onReport,
  memeTags = [],
  closeSheet,
}: Props) => {
  const [isDisabled, setIsDisabled] = useState(true);
  const [selectedReason, setSelectedReason] = useState('');
  const navigation = useNavigation<NavigationProp>();
  const dangerSheetRef = useRef<BottomSheetRef>(null);
  const { data: vibeSeeds = [] } = useMemeSeedsQuery({
    select: (data) => data.vibeSeeds,
  });
  const { data: tagsForReportFlow = [] } = useFetchInitData({
    select: (data) => data.tagsForReportFlow,
  });
  const reportableTag = tagsForReportFlow[0].tagName;
  const followedseeds = useMemo(() => {
    return vibeSeeds
      .filter((vibeSeed) => vibeSeed.isFollowed)
      .map((item) => item.name);
  }, [vibeSeeds]);
  const l_one_tags = memeTags.map((tag) => tag.name);

  const { data: reportReasons } = useFetchInitData({
    select: (initData) => initData.reportPost,
  });

  const handleReasonSelect = (reason: string) => {
    setSelectedReason(reason);
    setIsDisabled(false);
  };
  const [isDeleting, setIsDeleting] = useState(false);

  const submitHandler = async (hardReport: boolean) => {
    if (
      RiskyReasons.includes(selectedReason) &&
      followedseeds.includes(reportableTag) &&
      l_one_tags.includes(reportableTag) &&
      !hardReport
    ) {
      // closeSheet();
      setTimeout(() => {
        dangerSheetRef.current?.present();
      }, 500);
      return;
    }
    setIsDeleting(true);
    try {
      await onReport(selectedReason);
    } finally {
      setIsDeleting(false);
      dangerSheetRef.current?.dismiss();
    }
  };

  const renderedReasons: ReactNode = reportReasons?.map((reason) => {
    const selectReason = () => handleReasonSelect(reason);
    const isSelected = selectedReason === reason;
    return (
      <Pressable key={reason} style={styles.reasons} onPress={selectReason}>
        <Radio isSelected={isSelected} />
        <StyledText
          variant={!isSelected ? 'b1' : 'b1-m'}
          style={{
            color: isSelected
              ? colors.primary.yaleBlue
              : colors.typography.vampireBlack,
          }}
        >
          {reason}
        </StyledText>
      </Pressable>
    );
  });

  return (
    <>
      <View style={styles.wrapper}>
        <View style={styles.header}>
          <StyledText variant="b1-m">
            Why are you reporting this meme?
          </StyledText>
        </View>
        <View style={styles.reasonsContainer}>{renderedReasons}</View>
        <View style={styles.deleteButton}>
          <BaseButton
            isDisabled={isDisabled}
            label="Report Meme"
            icon={
              <Show fallback={<ActivityIndicator />} when={!isDeleting}>
                <ReportIcon
                  fillColor={colors.common.transparent}
                  size={dimensions[4]}
                  color={
                    isDisabled
                      ? colors.typography.blueDisabled
                      : colors.common.white
                  }
                />
              </Show>
            }
            onPress={() => submitHandler(false)}
          />
        </View>
      </View>
      <BottomSheet ref={dangerSheetRef}>
        <EditMemeVibeSheet
          onPressReportAnyway={() => submitHandler(true)}
          onPressEditVibe={() => {
            closeSheet();
            // dangerSheetRef.current?.dismiss()
            setTimeout(() => {
              navigation.navigate('Preferences', {
                preference: PreferenceTypes.MEME_PREFERENCE,
                vibeSeed: reportableTag,
                removedSeed: () => {
                  dangerSheetRef.current?.dismiss();
                },
              });
            }, 200);
          }}
        />
      </BottomSheet>
    </>
  );
};

export default ReportPostBottomSheet;
