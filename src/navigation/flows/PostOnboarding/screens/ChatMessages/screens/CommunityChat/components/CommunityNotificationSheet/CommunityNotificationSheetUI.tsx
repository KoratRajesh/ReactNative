import { View } from 'react-native';

import { Divider, Show, StyledText, Switch } from '@components';
import { colors } from '@foundation';

import styles from './styles';
import { Props } from './types';
import { useMemo } from 'react';

const CommunityNotificationSheetUI = ({
  header,
  channels: channelMap,
  onChange,
}: Props) => {
  const renderedOptions = useMemo(() => {
    return channelMap.map((option, index) => {
      const isLast = index === channelMap.length - 1;
      return (
        <View key={option.id}>
          <View style={styles.option}>
            <StyledText style={styles.text}>{option.name}</StyledText>
            <Switch
              initialTransitionEnabled={false}
              isSelected={option.isNotificationOn}
              onChange={(isSelected) => onChange(isSelected, option.id)}
            />
          </View>
          <Show when={!isLast}>
            <Divider color={colors.divider.dividerWhiteDiv} />
          </Show>
        </View>
      );
    });
  }, [channelMap, onChange]);
  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">{header}</StyledText>
      <View>{renderedOptions}</View>
    </View>
  );
};

export default CommunityNotificationSheetUI;
