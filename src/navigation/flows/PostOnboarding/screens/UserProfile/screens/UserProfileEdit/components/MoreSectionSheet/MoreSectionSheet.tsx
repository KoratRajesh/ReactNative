import { Pressable, View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';

import { PrimaryButton, Radio, StyledText } from '@components';

import styles from './styles';
import { Props } from './types';
import { useState } from 'react';
import { colors } from '@foundation';
import { useFetchInitData } from '@hooks';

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
        onPress={() => onPress(selectedItem)}
      />
    </View>
  );
};

export default MoreSectionSheet;
