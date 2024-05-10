import { TextStyle, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Props } from './types';
import styles from './styles';
import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';
import { CommonSection, PromptSection } from './components';
import { useLocalComplimentData } from '@hooks';
import { useCallback, useEffect } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const ComplimentNudgeSheet = ({
  selfProfilePhoto,
  onPressCompliment,
  commonItems,
}: Props) => {
  const coloredText: TextStyle = {
    color: colors.blueTypo,
  };
  const { data: localMeta } = useLocalComplimentData({
    select: (data) => data.meta,
  });
  const hasData =
    commonItems.artists.length > 0 || commonItems.watchlist.length > 0;
  const hasComplimentedOnPrompt = localMeta?.complimentSection === 'PROMPTS';
  const showCommonItems = hasData && !hasComplimentedOnPrompt;

  const fireMixpanelEvent = useCallback(
    (name: string) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.ComplimentMonetizationNudge,
        eventName: name,
        properties: {
          drop_off_via: localMeta?.complimentSection,
          field_shown: showCommonItems
            ? commonItems.artists.length > 0
              ? 'artists'
              : 'watchlist'
            : hasComplimentedOnPrompt
            ? 'prompt'
            : 'none',
        },
      });
    },
    [
      commonItems.artists.length,
      hasComplimentedOnPrompt,
      localMeta?.complimentSection,
      showCommonItems,
    ]
  );

  const onSendCompliment = useCallback(() => {
    fireMixpanelEvent('Send a compliment');
    onPressCompliment();
  }, [fireMixpanelEvent, onPressCompliment]);

  useEffect(() => {
    fireMixpanelEvent('Appeared');
  }, [fireMixpanelEvent]);

  return (
    <View style={styles.wrapper}>
      <FastImage source={{ uri: selfProfilePhoto }} style={styles.image} />
      <StyledText style={styles.text} variant="h2">
        Compliments are{' '}
        <StyledText style={[{}, coloredText]} variant="h2">
          3x more likely
        </StyledText>{' '}
        to get a match!
      </StyledText>
      {localMeta?.complimentSection === 'PROMPTS' ? <PromptSection /> : null}
      {showCommonItems ? <CommonSection commonItems={commonItems} /> : null}
      <View style={styles.btnWrapper}>
        <BaseButton
          label="Send a Compliment"
          size="md"
          variant="greenText"
          icon={
            <FastImage
              source={require('@images/common/Thunder3D.webp')}
              style={styles.complimentIcon}
            />
          }
          onPress={onSendCompliment}
        />
      </View>
    </View>
  );
};

export default ComplimentNudgeSheet;
