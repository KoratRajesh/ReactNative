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

const SmokingField = ({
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
        source={require('@images/user-profile-edit-screen/smoking.webp')}
        style={{
          width: 20,
          height: 20,
        }}
      />
      <StyledText>Do they smoke?</StyledText>
      <View style={{ flex: 1 }} />
      <TextButton
        icon={<ForwardIcon color={colors.primary.yaleBlue} />}
        iconPosition="right"
        label="Add"
        onPress={openBottomSheet}
      />
      <BottomSheet ref={bottomSheetRef} name="smokingHabit">
        <SmokingSheet onSave={onSave} />
      </BottomSheet>
    </View>
  );
};

const SmokingSheet = ({ onSave }: { onSave: (value: string[]) => void }) => {
  const { data } = useFetchInitData({
    select: (data) => data.syAdvancedFilterConfig.smokingHabitChoices || [],
  });

  const [selectedSmokingHabit, setSelectedSmokingHabit] = useState<string[]>(
    []
  );

  const onSelectSmokingHabit = (value: string) => {
    const newSelectedSmokingHabit = [...selectedSmokingHabit];
    if (newSelectedSmokingHabit.includes(value)) {
      setSelectedSmokingHabit(
        newSelectedSmokingHabit.filter((item) => item !== value)
      );
      newSelectedSmokingHabit.splice(newSelectedSmokingHabit.indexOf(value), 1);
    } else {
      newSelectedSmokingHabit.push(value);
      setSelectedSmokingHabit(newSelectedSmokingHabit);
    }
    onSave(newSelectedSmokingHabit);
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
          source={require('@images/user-profile-edit-screen/smoking.webp')}
          style={{ width: 20, height: 20 }}
        />
        <StyledText>Do they smoke?</StyledText>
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
                onPress={() => onSelectSmokingHabit(item.value)}
              >
                <StyledText>{item.label}</StyledText>
                <Checkbox
                  icon={<TickIcon color={colors.common.white} />}
                  isSelected={selectedSmokingHabit.includes(item.value)}
                  onPress={() => onSelectSmokingHabit(item.value)}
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

export default SmokingField;
