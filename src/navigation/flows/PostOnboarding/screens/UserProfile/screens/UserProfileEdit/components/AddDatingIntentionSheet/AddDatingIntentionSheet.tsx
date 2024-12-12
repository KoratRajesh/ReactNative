import { View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { BaseButton, StyledText } from '@components';
import styles from './styles';
import { Props } from './types';
import { useState } from 'react';
import { useFetchInitData } from '@hooks';
import {
  DatingGoals,
  DatingIntentionTile,
} from '@navigation/flows/Onboarding/screens/DatingIntention/components';

const AddDatingIntentionSheet = ({
  onPress,
  isLoading,
  initialData,
}: Props) => {
  const { data } = useFetchInitData({
    select: (data) => data.datingIntentionChoicesWithDescription,
  });
  const [selectedIntention, setSelectedIntention] =
    useState<DatingGoals | null>(
      data?.find((item) => item.title === initialData) ?? null
    );
  const onSelectIntention = (item) => {
    setSelectedIntention(item);
  };

  const renderItem = ({ item }) => {
    return (
      <DatingIntentionTile
        isRadioSelection
        goal={item}
        isSelected={item.title === selectedIntention?.title}
        onPress={() => onSelectIntention(item)}
      />
    );
  };

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.header} variant="h3">
        {'What do you want from your dates?'}
      </StyledText>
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

export default AddDatingIntentionSheet;
