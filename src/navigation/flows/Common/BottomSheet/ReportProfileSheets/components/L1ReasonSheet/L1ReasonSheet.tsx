import { Pressable, View } from 'react-native';
import { Fragment } from 'react';

import { Divider, Show, StyledText } from '@components';
import { useFetchReportReasons } from '@hooks';
import { colors } from '@foundation';

import styles from './styles';
import type { Props } from './types';
import FastImage from 'react-native-fast-image';

const L1ReasonSheet = ({ onPress }: Props) => {
  const { data: l1Reasons = [] } = useFetchReportReasons();
  const renderedReasons = l1Reasons.map((reason, index) => {
    const isLast = index === l1Reasons.length - 1;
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

export default L1ReasonSheet;
