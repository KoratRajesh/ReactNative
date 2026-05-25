import { Pressable, View } from 'react-native';
import React, {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  BackWithShaftIcon,
  PrimaryButton,
  Divider,
  Radio,
  ReportIcon,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import type { Props } from './types';
import { L2Reason } from '@types';
import { FlatList } from 'react-native-gesture-handler';

const L2ReasonSheet = ({
  l1Reason,
  flow,
  onPressBack,
  openOtherSheet,
  onPressReport,
  onPressUnmatch,
}: Props) => {
  const [selectedItem, setSelectedItem] = useState<L2Reason>();
  const [isLoading, setIsLoading] = useState(false);

  const flatListRef = useRef<FlatList>(null);

  const l2Reasons = useMemo(() => {
    if (!l1Reason) return [];
    return l1Reason.l2Reasons.filter((item) => item.flow.includes(flow));
  }, [flow, l1Reason]);

  // If there are no reasons, it means user wants to block ther other user
  const showReasons = l2Reasons.length > 0;
  const buttonLabel = !showReasons
    ? 'Block Profile'
    : flow === 'message'
    ? 'Report'
    : 'Report profile';

  const isDisabled = !selectedItem && showReasons;

  const onClickReason = useCallback(
    (reason: L2Reason) => {
      setSelectedItem(reason);
      if (reason.title.toLowerCase().includes('other')) {
        openOtherSheet();
      }
    },
    [openOtherSheet]
  );

  const callReportMutation = useCallback(
    async (reason: string, isReport: boolean) => {
      setIsLoading(true);
      try {
        await onPressReport(reason, isReport);
      } finally {
        setIsLoading(false);
      }
    },
    [onPressReport]
  );

  const handlePressUnmatch = useCallback(() => {
    onPressUnmatch?.();
  }, [onPressUnmatch]);

  const reportProfile = useCallback(async () => {
    if (showReasons) {
      if (!selectedItem) return;
      if (selectedItem.title.toLowerCase().includes('other')) {
        openOtherSheet();
        return;
      }
      await callReportMutation(selectedItem.title, true);
    } else {
      await callReportMutation('Block Profile', false);
    }
  }, [callReportMutation, openOtherSheet, selectedItem, showReasons]);

  const renderItem = ({ item: reason, index }) => {
    const isLast = index === l2Reasons.length - 1;
    const isSelected = selectedItem?.title == reason.title;
    return (
      <Fragment key={reason.title}>
        <Pressable
          style={styles.listItem}
          onPress={() => onClickReason(reason)}
        >
          <Radio isSelected={isSelected} />
          <StyledText
            style={[
              styles.text,
              {
                color: isSelected
                  ? colors.primary.yaleBlue
                  : colors.typography.onyx,
              },
            ]}
          >
            {reason.title}
          </StyledText>
        </Pressable>
        <Show when={!isLast}>
          <Divider color={colors.divider.dividerWhiteDiv} />
        </Show>
      </Fragment>
    );
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      flatListRef.current?.flashScrollIndicators();
    }, 200);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <View style={styles.wrapper}>
      <Show
        when={!!l1Reason?.description}
        fallback={
          <StyledText variant="h4">
            Why are you reporting this message?
          </StyledText>
        }
      >
        <View style={styles.header}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[3]} />}
            size="sm"
            onPress={onPressBack}
          />
          <View style={{ flex: 1 }}>
            <StyledText variant="h4">{l1Reason?.title ?? ''}</StyledText>
            <Show when={showReasons}>
              <StyledText style={styles.description} variant="c1-m">
                {l1Reason?.description ?? ''}
              </StyledText>
            </Show>
          </View>
        </View>
      </Show>
      <Show
        when={showReasons}
        fallback={
          <View style={styles.infoTextWrapper}>
            <StyledText variant="h4">{l1Reason?.subTitle ?? ''}</StyledText>
            <StyledText style={styles.infoText} variant="b1">
              {l1Reason?.description ?? ''}
            </StyledText>
          </View>
        }
      >
        <FlatList
          ref={flatListRef}
          showsVerticalScrollIndicator
          data={l2Reasons}
          renderItem={renderItem}
        />
      </Show>
      <View style={l2Reasons.length > 7 ? styles.bottomBtnWrapper : null}>
        <PrimaryButton
          isDisabled={isDisabled}
          isLoading={isLoading}
          label={buttonLabel}
          icon={
            <ReportIcon
              fillColor={colors.common.transparent}
              size={dimensions[4]}
              color={
                isDisabled
                  ? colors.typography.blueDisabled
                  : colors.common.white
              }
            />
          }
          onPress={reportProfile}
        />
        <Show when={flow === 'message'}>
          <Pressable onPress={handlePressUnmatch}>
            <StyledText style={styles.unmatchText}>Unmatch instead</StyledText>
          </Pressable>
        </Show>
      </View>
    </View>
  );
};

export default React.memo(L2ReasonSheet);
