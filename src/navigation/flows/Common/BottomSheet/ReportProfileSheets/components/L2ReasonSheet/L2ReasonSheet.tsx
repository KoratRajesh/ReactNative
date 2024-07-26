import { Pressable, View } from 'react-native';
import { Fragment, useCallback, useMemo, useState } from 'react';

import {
  BackWithShaftIcon,
  BaseButton,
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

const L1ReasonSheet = ({
  l1Reason,
  flow,
  onPressBack,
  openOtherSheet,
  onPressReport,
}: Props) => {
  const [selectedItem, setSelectedItem] = useState<L2Reason>();
  const [isLoading, setIsLoading] = useState(false);

  const l2Reasons = useMemo(() => {
    if (!l1Reason) return [];
    return l1Reason.l2Reasons.filter((item) => item.flow.includes(flow));
  }, [flow, l1Reason]);

  const isDisabled = !selectedItem;

  const onClickReason = useCallback(
    (reason: L2Reason) => {
      setSelectedItem(reason);
      if (reason.title.toLowerCase().includes('other')) {
        openOtherSheet();
      }
    },
    [openOtherSheet]
  );

  const reportProfile = useCallback(async () => {
    if (!selectedItem) return;
    if (selectedItem.title.toLowerCase().includes('other')) {
      openOtherSheet();
    }
    setIsLoading(true);
    try {
      await onPressReport(selectedItem.title);
    } finally {
      setIsLoading(false);
    }
  }, [onPressReport, openOtherSheet, selectedItem]);

  const renderedReasons = l2Reasons.map((reason, index) => {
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
  });
  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[3]} />}
          size="sm"
          onPress={onPressBack}
        />
        <View>
          <StyledText variant="h4">{l1Reason?.title ?? ''}</StyledText>
          <StyledText variant="c1-m">{l1Reason?.description ?? ''}</StyledText>
        </View>
      </View>
      <View>{renderedReasons}</View>
      <BaseButton
        isDisabled={isDisabled}
        isLoading={isLoading}
        label="Report Profile"
        icon={
          <ReportIcon
            fillColor={colors.common.transparent}
            size={dimensions[4]}
            color={
              !selectedItem ? colors.typography.tDisabled : colors.common.white
            }
          />
        }
        onPress={reportProfile}
      />
    </View>
  );
};

export default L1ReasonSheet;
