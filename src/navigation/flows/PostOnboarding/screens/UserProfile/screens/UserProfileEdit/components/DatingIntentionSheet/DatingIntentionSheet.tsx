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

const DatingIntentionSheet = ({ onPress, isLoading, initialData }: Props) => {
  const [selectedIntention, setSelectedIntention] = useState<DatingGoals>();

  const onSelectIntention = (item) => {
    setSelectedIntention(item);
  };
  console.log(initialData);

  const { data } = useFetchInitData({
    select: (data) => data.datingIntentionChoicesWithDescription,
  });
  const renderItem = ({ item }) => {
    return (
      <DatingIntentionTile
        // isRadioSelection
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
        data={data}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
      />
      <BaseButton
        // isDisabled={!selectedItem || isLoading}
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
