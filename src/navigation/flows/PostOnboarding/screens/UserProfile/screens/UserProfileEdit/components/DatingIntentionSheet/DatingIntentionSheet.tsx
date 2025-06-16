import { View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { BaseButton, Show, StyledText } from '@components';
import styles from './styles';
import { Props } from './types';
import { useState } from 'react';
import { useFetchInitData } from '@hooks';
import {
  DatingGoals,
  DatingIntentionTile,
} from '@navigation/flows/Onboarding/screens/DatingIntention/components';

const DatingIntentionSheet = ({
  onPress,
  isForUpdate,
  isLoading,
  initialData,
  title,
}: Props) => {
  const { data } = useFetchInitData({
    select: (data) => data.datingIntentionChoicesWithDescription,
  });
  const [selectedIntention, setSelectedIntention] =
    useState<DatingGoals | null>(
      data?.find((item) => item.title === initialData) ?? null
    );

  const renderItem = ({ item }) => {
    return (
      <DatingIntentionTile
        isRadioSelection
        goal={item}
        isSelected={item.title === selectedIntention?.title}
        onPress={() => setSelectedIntention(item)}
      />
    );
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.titleWrapper}>
        <StyledText style={styles.title} variant="h3">
          {title
            ? title
            : isForUpdate
            ? 'Update your dating goals'
            : 'What do you want from your dates?'}
        </StyledText>
        <Show when={isForUpdate}>
          <StyledText style={styles.subTitle} variant="b2-m">
            {
              "We've updated the list. Read the details and pick that fits you best."
            }
          </StyledText>
        </Show>
      </View>
      <FlatList
        ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
        contentContainerStyle={styles.flatListContent}
        data={data}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />
      <BaseButton
        isDisabled={!selectedIntention || isLoading}
        isLoading={isLoading}
        label="Save"
        onPress={() => {
          onPress(selectedIntention?.title ?? '');
        }}
      />
    </View>
  );
};

export default DatingIntentionSheet;
