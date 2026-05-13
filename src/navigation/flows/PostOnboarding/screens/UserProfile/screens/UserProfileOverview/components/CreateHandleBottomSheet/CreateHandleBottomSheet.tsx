import { useState } from 'react';
import { BaseButton, ProfileIcon, StyledText, TextField } from '@components';
import { colors, dimensions } from '@foundation';
import { Animated, Keyboard, View } from 'react-native';
import { styles } from './styles';
import {
  UgcProfileQueryData,
  useFetchUgcProfile,
  useUgcProfileMutation,
  useValidateMemeHandle,
} from '@hooks';
import { QueryKeyGenerator, debounce } from '@utils';

import type { Props } from './types';
// import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { AnalyticsManager, EventEnum } from '@managers';
import { queryClient } from '@providers';
import FastImage from '@d11/react-native-fast-image';

const CreateHandleBottomSheet = ({
  handle,
  closeBottomSheet,
  onSuccess,
}: Props) => {
  const { data: ugcUser } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });
  const { isLoading, mutateAsync } = useUgcProfileMutation({
    onSuccess: () => {
      if (closeBottomSheet) {
        closeBottomSheet();
      }
      queryClient.setQueryData<UgcProfileQueryData>(
        QueryKeyGenerator.UgcProfile(),
        (prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            ugcUser: {
              ...prev.ugcUser,
              handleName: name,
            },
          };
        }
      );
      AnalyticsManager.logEvent({
        eventType: EventEnum.UGCCreatorHandle,
        eventName: `${handle ? 'Update' : 'Create'} Handle`,
        properties: { handle: name },
      }).then(() => onSuccess());
    },
  });
  const [name, setName] = useState('');
  const { data } = useValidateMemeHandle({ query: name });

  const wrapperStyles = { paddingTop: dimensions[3] };

  const debounceSetName = debounce('createMemeHandle', setName, 500);
  const changeHandler = (username: string) => {
    debounceSetName(username);
  };

  const createHandle = async () => {
    Keyboard.dismiss();
    if (data?.isValid) {
      const mapCopy: number[] = ugcUser?.defaultPublishSections
        ? Array.from(new Set(ugcUser.defaultPublishSections))
        : [];
      await mutateAsync({
        payload: { handleName: name, defaultPublishSections: mapCopy },
      });
    }
  };

  // const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const focusHandler = () => {
    // shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    // shouldHandleKeyboardEvents.value = false;
  };

  return (
    <View style={[styles.wrapper, wrapperStyles]}>
      <View style={styles.innerWrapper}>
        <View style={styles.headerWrap}>
          <FastImage
            source={require('@images/UGCFlow/featured-creator.webp')}
            style={styles.leaves}
          />
        </View>
        <View style={styles.searchSection}>
          <Animated.View style={styles.headerText}>
            <ProfileIcon color={colors.primary.yaleBlue} />
            <StyledText variant="h4">
              {handle ? 'Your handle' : `Create your handle`}
            </StyledText>
          </Animated.View>
          <TextField
            autoFocus
            autoCapitalize="none"
            defaultValue={handle}
            icon={<StyledText style={styles.textIcon}>@</StyledText>}
            invalidFeedbackText={data?.reason ?? ''}
            isInvalid={!(data?.isValid ?? true)}
            maxLength={20}
            placeholder="Your handle"
            variant="experimental"
            onBlur={blurHandler}
            onChangeText={changeHandler}
            onFocus={focusHandler}
          />
        </View>
        <View style={styles.buttonWrapper}>
          <BaseButton
            isDisabled={!(data?.isValid ?? false) || isLoading}
            isLoading={isLoading}
            label={handle ? 'Update' : 'Create'}
            size="sm"
            onPress={createHandle}
          />
        </View>
      </View>
    </View>
  );
};

export default CreateHandleBottomSheet;
