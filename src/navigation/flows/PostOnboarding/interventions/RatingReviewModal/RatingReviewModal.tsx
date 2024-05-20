import { View, Pressable } from 'react-native';

import FastImage from 'react-native-fast-image';
import InAppReview from 'react-native-in-app-review';
import { BaseButton, Chip, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useState } from 'react';
import {
  useFetchInitData,
  useInitDataMutation,
  useRatingReviewMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { InitData } from '@types';

const RatingReviewModal = ({
  onDismiss,
  onSelectedOther,
}: {
  onDismiss: () => void;
  onSelectedOther: (reason: string) => void;
}) => {
  const [yesSelected, setYesSelected] = useState(false);
  const [noSelected, setNoSelected] = useState(false);
  const [showMoreOptions, setShowMoreOptions] = useState(false);

  const [selectedReason, setSelectedReason] = useState<string>('');

  const { mutate } = useRatingReviewMutation({});
  const { mutateAsync } = useInitDataMutation();

  const { data: config } = useFetchInitData();

  const client = useQueryClient();

  const reasons = config?.ratingReviewOptions.options;

  const textReasons = config?.ratingReviewOptions.textOptions;

  const renderedOptions = reasons?.map((reason) => {
    const isSelected = selectedReason === reason;

    const toggleReason = (isSelected) => {
      if (isSelected) {
        setSelectedReason(reason);
      } else {
        setSelectedReason('');
      }
    };

    return (
      <Chip
        key={reason}
        isSelected={isSelected}
        label={reason}
        onChange={toggleReason}
      />
    );
  });

  const onSubmit = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.AppReview,
      eventName: 'Dislike button',
      properties: {
        reason: selectedReason,
      },
    });
    if (
      textReasons?.filter((reason) => reason === selectedReason).length ??
      0 > 0
    ) {
      onSelectedOther(selectedReason);
    } else {
      mutate({
        reason: selectedReason,
        status: 'NO',
      });
      onDismiss();
    }
  };

  const onPressYes = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.AppReview,
      eventName: 'Like button pressed',
    });
    if (!yesSelected) {
      setNoSelected(false);
      setShowMoreOptions(false);
      mutate({
        status: 'YES',
      });
      AnalyticsManager.logEvent({
        eventType: EventEnum.AppReviewFeedback,
        eventName: 'Appeared',
      });

      const yayPressed = primitiveStorage.getBoolean(
        MetaInfoStorageKeys.YayPressedRecently
      );
      mutateAsync({ appKilledAfterYay: true });
      client.setQueryData(QueryKeyGenerator.InitData(), (data: InitData) => {
        return {
          ...data,
          userAppConfig: {
            ...data.userAppConfig,
            appKilledAfterYay: true,
          },
        };
      });
      if (!yayPressed) {
        primitiveStorage.set(MetaInfoStorageKeys.YayPressedRecently, true);
        primitiveStorage.set(
          MetaInfoStorageKeys.YayPressTime,
          new Date().toString()
        );
      }

      InAppReview.RequestInAppReview()
        .then(() => {
          setTimeout(() => {
            onDismiss();
          }, 1000);
        })
        .catch((error) => {
          //we continue our app flow.
          // we have some error could happen while lanuching InAppReview,
          // Check table for errors and code number that can return in catch.
          console.log(error);
        });
    }

    setYesSelected(!yesSelected);
  };

  const onPressNo = () => {
    if (!noSelected) {
      setShowMoreOptions(true);
    } else {
      setShowMoreOptions(false);
    }
    setNoSelected(!noSelected);
  };

  return (
    <View
      style={{
        gap: dimensions[3],
        padding: dimensions[5],
        alignContent: 'center',
        alignItems: 'center',
      }}
    >
      <StyledText variant="h3">Having fun Schmoozing?</StyledText>
      <StyledText variant="b2-m">Tell us how you feel</StyledText>
      <View
        style={{
          flexDirection: 'row',
          gap: dimensions[3],
        }}
      >
        <View
          style={{
            gap: dimensions[2],

            alignItems: 'center',
          }}
        >
          <Pressable
            style={{
              height: 124,
              width: 124,
              borderRadius: 20,
            }}
            onPress={onPressNo}
          >
            <FastImage
              resizeMode="contain"
              style={{ flex: 1 }}
              source={
                noSelected
                  ? require('@images/interventions/nay-selected.webp')
                  : require('@images/interventions/nay.webp')
              }
            />
          </Pressable>
          <StyledText>Nay</StyledText>
        </View>
        <View
          style={{
            gap: dimensions[2],
            alignItems: 'center',
          }}
        >
          <Pressable
            style={{
              height: 124,
              width: 124,
              borderRadius: 20,
            }}
            onPress={onPressYes}
          >
            <FastImage
              resizeMode="contain"
              style={{ flex: 1 }}
              source={
                yesSelected
                  ? require('@images/interventions/yay-selected.webp')
                  : require('@images/interventions/yay.webp')
              }
            />
          </Pressable>
          <StyledText>Yay</StyledText>
        </View>
      </View>
      <Show when={showMoreOptions}>
        <View
          style={{
            width: '100%',
            gap: dimensions[3],
          }}
        >
          <View
            style={{
              width: '100%',
              height: 1.2,
              backgroundColor: colors._newColors.monoVariants.chillGrey_3,
            }}
          />
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: dimensions[4],
            }}
          >
            {renderedOptions}
          </View>
          <View
            style={{
              width: '100%',
            }}
          >
            <BaseButton
              isDisabled={selectedReason === ''}
              label="Submit"
              size="lg"
              onPress={onSubmit}
            />
          </View>
        </View>
      </Show>
    </View>
  );
};

export default RatingReviewModal;
