import { Pressable, View } from 'react-native';
import styles from './styles';
import { Divider, Show, StyledText } from '@components';
import { useFetchReportReasons } from '@hooks';
import { colors } from '@foundation';
import { Fragment } from 'react';

const L1ReasonSheet = () => {
  const { data: l1Reasons = [] } = useFetchReportReasons();
  const renderedReasons = l1Reasons.map((reason, index) => {
    const isLast = index === l1Reasons.length - 1;
    return (
      <Fragment key={reason.title}>
        <Pressable style={styles.listItem}>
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
