import { AnalyticsManager, EventEnum } from '@managers';
import { Pressable, View } from 'react-native';
import { PrimaryButton, Radio, StyledText } from '@components';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';

import { FlatList } from 'react-native-gesture-handler';
import { Props } from './types';
import { colors } from '@foundation';
import styles from './styles';

export const titleMap = {
  Religion: 'What are your religious beliefs?',
  Drinking: 'Do you drink?',
  Smoke: 'Do you smoke?',
  DatingIntention: 'What do you want from your dates?',
  Gender: 'Select your gender',
};

const MoreSectionSheet = ({
  field,
  onPress,
  isLoading,
  initialData,
  title,
  subtitle,
  icon,
  source = 'edit_profile',
}: Props) => {
  const [selectedItem, setSelectedItem] = useState(initialData ?? '');
  const { data: optionsMap = {} } = useFetchInitData({
    select: (data) => ({
      Religion: data.religiousBeliefChoices,
      Drinking: data.drinkingHabitChoices,
      Smoke: data.smokingHabitChoices,
      DatingIntention: data.datingIntentionChoices,
      Gender: data.gender,
    }),
  });

  const callOpenEvent = useRef(false);
  const { data: profileCreatedAt } = useUserDetailsQuery({
    select: (data) => data.profileCreatedAt,
  });
  const { data: userData } = useUserDetailsQuery();

  const user_type = useMemo(() => {
    if (!profileCreatedAt) return 'new';
    const createdTimestamp = Date.parse(profileCreatedAt);
    if (isNaN(createdTimestamp)) return 'new';
    const isCreatedBeforeDec5 = createdTimestamp < Date.UTC(2025, 11, 5);
    return isCreatedBeforeDec5 ? 'old' : 'new';
  }, [profileCreatedAt]);

  useEffect(() => {
    if (!callOpenEvent.current) {
      callOpenEvent.current = true;
      AnalyticsManager.logEvent({
        eventType: EventEnum.ReligiousBeliefsBS,
        eventName: 'Appeared',
        properties: {
          user_type,
          source,
          prev_belief: initialData,
          onboarding_mode: userData?.flowName,
          profile_completion_percentage: userData?.profileCompletionPercentage,
        },
      });
    }
  }, [
    initialData,
    source,
    userData?.flowName,
    user_type,
    userData?.profileCompletionPercentage,
  ]);

  const onSavePress = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ReligiousBeliefsBS,
      eventName: 'Save Button',
      properties: {
        user_type,
        source,
        prev_belief: initialData,
        current_belief: selectedItem,
        onboarding_mode: userData?.flowName,
        profile_completion_percentage: userData?.profileCompletionPercentage,
      },
    });
    onPress(selectedItem);
  };

  const renderItem = ({ item }) => {
    return (
      <Pressable style={styles.tile} onPress={() => setSelectedItem(item)}>
        <Radio isSelected={selectedItem == item} />
        <StyledText
          style={{
            color:
              selectedItem == item
                ? colors.primary.yaleBlue
                : colors.typography.onyx,
          }}
        >
          {item}
        </StyledText>
      </Pressable>
    );
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerWrapper}>
        {icon}
        <StyledText style={styles.header} variant="h3">
          {title ? title : titleMap[field] ?? ''}
        </StyledText>
        {subtitle ? (
          <StyledText style={styles.subtitle} variant="b2-m">
            {subtitle}
          </StyledText>
        ) : null}
      </View>
      <FlatList
        contentContainerStyle={styles.listWrapper}
        data={optionsMap[field] ?? []}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />
      <PrimaryButton
        isDisabled={!selectedItem || isLoading}
        isLoading={isLoading}
        label="Save"
        size="lg"
        onPress={onSavePress}
      />
    </View>
  );
};

export default MoreSectionSheet;
