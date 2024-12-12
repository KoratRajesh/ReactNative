import { BaseButton, ScreenFrame, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { ProfileProgressBar } from '@navigation/flows/Onboarding/components';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';
import { FlashList } from '@shopify/flash-list';
import { useState } from 'react';
import { useFetchInitData } from '@hooks';
import { DatingGoals, DatingIntentionTile } from './components';

const DatingIntentionScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };
  const [selectedIntention, setSelectedIntention] = useState<DatingGoals>();
  const { data } = useFetchInitData({
    select: (data) => data.datingIntentionChoicesWithDescription,
  });

  // const { mutate, isLoading } = useUserDetailsMutation();

  const submitHandler = () => {
    navigation.navigate('MemeVibeInit');
  };

  const onSelectIntention = (item) => {
    setSelectedIntention(item);
  };

  const renderItem = ({ item }) => {
    return (
      <DatingIntentionTile
        goal={item}
        isSelected={item.title === selectedIntention?.title}
        onPress={() => onSelectIntention(item)}
      />
    );
  };

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.innerWrapper}>
          <View style={{ marginBottom: 12 }}>
            <ProfileProgressBar progress={8} />
          </View>
          <View style={{ gap: dimensions[2], marginVertical: 12 }}>
            <StyledText variant="h3">💌 What are your dating goals?</StyledText>
            <StyledText
              style={{ color: colors.typography.onyx }}
              variant="b2-m"
            >
              Let us know what you’re into to find your kind of people
            </StyledText>
          </View>
          <FlashList
            data={data}
            estimatedItemSize={80}
            renderItem={renderItem}
          />
          <View style={styles.buttonWrapper}>
            <BaseButton
              isDisabled={!selectedIntention}
              // isLoading={isLoading}
              label="Continue"
              onPress={submitHandler}
            />
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default DatingIntentionScreen;
