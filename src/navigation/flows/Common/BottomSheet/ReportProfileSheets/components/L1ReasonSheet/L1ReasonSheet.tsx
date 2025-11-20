import { Pressable, View } from 'react-native';
import React, { Fragment, useMemo } from 'react';

import { Divider, Show, StyledText } from '@components';
import { useFetchReportReasons } from '@hooks';
import { colors } from '@foundation';

import styles from './styles';
import type { Props } from './types';
import FastImage from '@d11/react-native-fast-image';

const L1ReasonSheet = ({ flow, onPress }: Props) => {
  const { data: l1Reasons = [] } = useFetchReportReasons();

  const filteredReasons = useMemo(() => {
    if (!l1Reasons) return [];
    return l1Reasons.filter((reason) => reason.flow.includes(flow));
  }, [flow, l1Reasons]);

  const renderedReasons = filteredReasons.map((reason, index) => {
    const isLast = index === filteredReasons.length - 1;
    return (
      <Fragment key={reason.title}>
        <Pressable style={styles.listItem} onPress={() => onPress(reason)}>
          <FastImage source={{ uri: reason.iconUrl }} style={styles.icon} />
          <StyledText style={styles.text}>{reason.title}</StyledText>
        </Pressable>
        <Show when={!isLast}>
          <Divider color={colors.divider.dividerWhiteDiv} />
        </Show>
      </Fragment>
    );
  });
  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">Why are you reporting this profile?</StyledText>
      <View>{renderedReasons}</View>
    </View>
  );
};

export default React.memo(L1ReasonSheet);
