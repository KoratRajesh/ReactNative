import { BaseButton, StyledText, TickIcon } from '@components';
import { colors, dimensions } from '@foundation';
import { Checkbox } from '@navigation/flows/Onboarding/screens/NameGenderForm/components';
import React, { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FEEDBACK_BOTTOM_SHEET_DATA } from '../constants';
const FeedbackBottomSheet = React.memo(
  ({
    onSubmitFeedback,
  }: {
    onSubmitFeedback: (feedback: string[]) => void;
  }) => {
    const [selectedItems, setSelectedItems] = useState<string[]>([]);
    const { bottom } = useSafeAreaInsets();
    return (
      <View
        style={{
          flex: 1,
          paddingHorizontal: dimensions[4],
          paddingBottom: bottom,
        }}
      >
        <View>
          <StyledText variant="h3">What went wrong?</StyledText>
          <StyledText
            style={{ color: colors.typography.onyx, marginTop: dimensions[2] }}
            variant="b2-m"
          >
            Select all that apply
          </StyledText>
        </View>
        <View style={{ marginTop: dimensions[6] }}>
          {FEEDBACK_BOTTOM_SHEET_DATA.map((item: string, index: number) => {
            return (
              <View key={item}>
                <TouchableOpacity
                  key={item}
                  hitSlop={dimensions[2]}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}
                  onPress={() => {
                    if (item === 'Other') {
                      onSubmitFeedback(['Other']);
                      setSelectedItems([]);
                      return;
                    }
                    if (selectedItems.includes(item)) {
                      setSelectedItems(
                        selectedItems.filter((_item) => _item !== item)
                      );
                    } else {
                      setSelectedItems([...selectedItems, item]);
                    }
                  }}
                >
                  <Checkbox
                    icon={<TickIcon color={colors.common.white} />}
                    isSelected={selectedItems.includes(item)}
                    onPress={() => {
                      if (selectedItems.includes(item)) {
                        setSelectedItems(
                          selectedItems.filter((_item) => _item !== item)
                        );
                      } else {
                        setSelectedItems([...selectedItems, item]);
                      }
                    }}
                  />
                  <StyledText
                    variant="b1-m"
                    style={{
                      color: colors.typography.onyx,
                      marginLeft: dimensions[2],
                    }}
                  >
                    {item}
                  </StyledText>
                </TouchableOpacity>
                {index < FEEDBACK_BOTTOM_SHEET_DATA.length - 1 && (
                  <View
                    style={{
                      width: '100%',
                      height: 1,
                      marginVertical: dimensions[4],
                      backgroundColor: colors.divider.dividerWhiteDiv,
                    }}
                  />
                )}
              </View>
            );
          })}
        </View>
        <View style={{ marginTop: dimensions[6] }}>
          <StyledText style={{ color: colors.typography.onyx }} variant="c1-m">
            Submitting feedback will include this full conversation to help
            improve schmooze AI.
          </StyledText>
          <View style={{ width: '100%', marginTop: dimensions[6] }}>
            <BaseButton
              isDisabled={selectedItems.length === 0}
              isLoading={false}
              label={'Submit feeedback'}
              onPress={() => {
                onSubmitFeedback(selectedItems);
              }}
            />
          </View>
        </View>
      </View>
    );
  }
);

export default FeedbackBottomSheet;
