import {
  BottomSheet,
  BottomSheetRef,
  ForwardIcon,
  StyledText,
  TextButton,
  TickIcon,
} from '@components';
import { FlatList, Pressable, View } from 'react-native';
import { useRef, useState } from 'react';

import { Checkbox } from '@navigation/flows/Onboarding/screens/NameGenderForm/components';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { useFetchInitData } from '@hooks';

const DatingGoalField = ({
  onChange,
}: {
  onChange: (value: string[]) => void;
}) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const onSave = (value: string[]) => {
    onChange(value);
  };

  const openBottomSheet = () => {
    bottomSheetRef.current?.present();
  };
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <FastImage
        source={require('@images/user-profile-edit-screen/dating-intention.webp')}
        style={{
          width: 20,
          height: 20,
        }}
      />
      <StyledText>What&apos;s their dating goal?</StyledText>
      <View style={{ flex: 1 }} />
      <TextButton
        icon={<ForwardIcon color={colors.primary.yaleBlue} />}
        iconPosition="right"
        label="Add"
        onPress={openBottomSheet}
      />
      <BottomSheet ref={bottomSheetRef} name="datingIntentions">
        <DatingGoalSheet onSave={onSave} />
      </BottomSheet>
    </View>
  );
};

const DatingGoalSheet = ({ onSave }: { onSave: (value: string[]) => void }) => {
  const { data } = useFetchInitData({
    select: (data) => data.syAdvancedFilterConfig.datingIntentionsChoices || [],
  });

  const [selectedDatingIntentions, setSelectedDatingIntentions] = useState<
    string[]
  >([]);

  const onSelectDatingIntention = (value: string) => {
    const newSelectedDatingIntentions = [...selectedDatingIntentions];
    if (newSelectedDatingIntentions.includes(value)) {
      setSelectedDatingIntentions(
        newSelectedDatingIntentions.filter((item) => item !== value)
      );
      newSelectedDatingIntentions.splice(
        newSelectedDatingIntentions.indexOf(value),
        1
      );
    } else {
      newSelectedDatingIntentions.push(value);
      setSelectedDatingIntentions(newSelectedDatingIntentions);
    }
    onSave(newSelectedDatingIntentions);
  };

  return (
    <View style={{ paddingHorizontal: 12 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <FastImage
          source={require('@images/user-profile-edit-screen/dating-intention.webp')}
          style={{ width: 20, height: 20 }}
        />
        <StyledText>What&apos;s their dating goal?</StyledText>
      </View>
      <FlatList
        data={data}
        renderItem={({ item, index }) => {
          return (
            <View>
              <Pressable
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  paddingHorizontal: 8,
                  paddingVertical: 12,
                }}
                onPress={() => onSelectDatingIntention(item.value)}
              >
                <StyledText>{item.label}</StyledText>
                <Checkbox
                  icon={<TickIcon color={colors.common.white} />}
                  isSelected={selectedDatingIntentions.includes(item.value)}
                  onPress={() => onSelectDatingIntention(item.value)}
                />
              </Pressable>
              {index < (data?.length || 0) - 1 && (
                <View
                  style={{
                    height: 1,
                    backgroundColor: colors.divider.dividerWhiteDiv,
                  }}
                />
              )}
            </View>
          );
        }}
      />
    </View>
  );
};

export default DatingGoalField;
