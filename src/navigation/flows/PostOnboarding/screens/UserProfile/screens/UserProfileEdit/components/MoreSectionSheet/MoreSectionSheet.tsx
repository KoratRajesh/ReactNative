import { AnalyticsManager, EventEnum } from '@managers';
import { Pressable, View } from 'react-native';
import { PrimaryButton, Radio, StyledText } from '@components';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';

import { FlatList } from 'react-native-gesture-handler';
import { Props } from './types';
import { colors, getZodiacIcon } from '@foundation';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';

export const titleMap = {
  Religion: 'What are your religious beliefs?',
  Drinking: 'Do you drink?',
  Smoke: 'Do you smoke?',
  DatingIntention: 'What do you want from your dates?',
  Gender: 'Select your gender',
  ZodiacSign: 'What’s your zodiac sign?',
};

const zodiacSignMap = [
  { title: 'Aries', iconUrl: getZodiacIcon('aries', 'blue') },
  { title: 'Taurus', iconUrl: getZodiacIcon('taurus', 'blue') },
  { title: 'Gemini', iconUrl: getZodiacIcon('gemini', 'blue') },
  { title: 'Cancer', iconUrl: getZodiacIcon('cancer', 'blue') },
  { title: 'Leo', iconUrl: getZodiacIcon('leo', 'blue') },
  { title: 'Virgo', iconUrl: getZodiacIcon('virgo', 'blue') },
  { title: 'Libra', iconUrl: getZodiacIcon('libra', 'blue') },
  { title: 'Scorpio', iconUrl: getZodiacIcon('scorpio', 'blue') },
  { title: 'Sagittarius', iconUrl: getZodiacIcon('sagittarius', 'blue') },
  { title: 'Capricorn', iconUrl: getZodiacIcon('capricorn', 'blue') },
  { title: 'Aquarius', iconUrl: getZodiacIcon('aquarius', 'blue') },
  { title: 'Pisces', iconUrl: getZodiacIcon('pisces', 'blue') },
];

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
        },
      });
    }
  }, [initialData, source, userData?.flowName, user_type]);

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
      {field === 'ZodiacSign' ? (
        <View style={styles.chipWrap}>
          {zodiacSignMap.map((item) => (
            <Pressable
              key={item.title}
              style={[
                styles.chipInside,
                {
                  backgroundColor:
                    selectedItem == item.title
                      ? colors.background.tidalGreen
                      : colors.primary.blueShadesBlue_11,
                  borderColor:
                    selectedItem == item.title
                      ? colors.greenShades.greenDull2
                      : colors.divider.dividerWhiteDiv,
                },
              ]}
              onPress={() => setSelectedItem(item.title)}
            >
              <FastImage
                resizeMode="contain"
                source={{ uri: item.iconUrl }}
                style={styles.icon}
              />
              <StyledText
                style={{
                  color:
                    selectedItem == item.title
                      ? colors.typography.vampireBlack
                      : colors.typography.onyx,
                }}
              >
                {item.title}
              </StyledText>
            </Pressable>
          ))}
        </View>
      ) : (
        <FlatList
          contentContainerStyle={styles.listWrapper}
          data={optionsMap[field] ?? []}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      )}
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
