import {
  BottomSheet,
  BottomSheetRef,
  ForwardIcon,
  StyledText,
  TextButton,
  TickIcon,
} from '@components';
import { FlatList, Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { useRef, useState } from 'react';

import { Checkbox } from '@navigation/flows/Onboarding/screens/NameGenderForm/components';
import FastImage from '@d11/react-native-fast-image';
import { useFetchInitData } from '@hooks';

const ReligionField = ({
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
        gap: dimensions[2],
      }}
    >
      <FastImage
        source={require('@images/user-profile-edit-screen/language.webp')}
        style={{
          width: 20,
          height: 20,
        }}
      />
      <StyledText style={{ flex: 1 }}>
        What’s their religious beliefs?
      </StyledText>

      <TextButton
        icon={<ForwardIcon color={colors.primary.yaleBlue} />}
        iconPosition="right"
        label="Add"
        onPress={openBottomSheet}
      />
      <BottomSheet ref={bottomSheetRef} name="religiousBeliefs">
        <ReligionSheet onSave={onSave} />
      </BottomSheet>
    </View>
  );
};

const ReligionSheet = ({ onSave }: { onSave: (value: string[]) => void }) => {
  const { data } = useFetchInitData({
    select: (data) => data.syAdvancedFilterConfig.religiousBeliefChoices || [],
  });

  const [selectedReligiousBeliefs, setSelectedReligiousBeliefs] = useState<
    string[]
  >([]);

  const onSelectReligiousBelief = (value: string) => {
    const newSelectedReligiousBeliefs = [...selectedReligiousBeliefs];
    if (newSelectedReligiousBeliefs.includes(value)) {
      setSelectedReligiousBeliefs(
        newSelectedReligiousBeliefs.filter((item) => item !== value)
      );
      newSelectedReligiousBeliefs.splice(
        newSelectedReligiousBeliefs.indexOf(value),
        1
      );
    } else {
      newSelectedReligiousBeliefs.push(value);
      setSelectedReligiousBeliefs(newSelectedReligiousBeliefs);
    }
    onSave(newSelectedReligiousBeliefs);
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
          source={require('@images/user-profile-edit-screen/religious-beliefs.webp')}
          style={{ width: 20, height: 20 }}
        />
        <StyledText variant="h4">{`What’s their dating goal?`}</StyledText>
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
                onPress={() => onSelectReligiousBelief(item.value)}
              >
                <StyledText>{item.label}</StyledText>
                <Checkbox
                  icon={<TickIcon color={colors.common.white} />}
                  isSelected={selectedReligiousBeliefs.includes(item.value)}
                  onPress={() => onSelectReligiousBelief(item.value)}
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

export default ReligionField;
