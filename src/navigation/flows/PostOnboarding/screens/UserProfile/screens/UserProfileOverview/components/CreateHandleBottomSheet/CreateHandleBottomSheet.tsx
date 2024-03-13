import { useState } from 'react';
import {
  TopNavIconButton,
  BaseButton,
  CrossIcon,
  GradientText,
  ProfileIcon,
  StyledText,
  TextField,
  Show,
} from '@components';
import { colors, dimensions } from '@foundation';
import { Animated, Keyboard, View } from 'react-native';
import { styles } from './styles';
import FastImage from 'react-native-fast-image';
import {
  UgcProfileQueryData,
  useUgcProfileMutation,
  useValidateMemeHandle,
} from '@hooks';
import { QueryKeyGenerator, debounce } from '@utils';

import type { Props } from './types';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { AnalyticsManager, EventEnum } from '@managers';
import { queryClient } from '@providers';

const CreateHandleBottomSheet = ({
  handle,
  closeBottomSheet,
  onSuccess,
}: Props) => {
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

  const wrapperStyles = { paddingTop: dimensions[5] };

  const debounceSetName = debounce('createMemeHandle', setName, 500);
  const changeHandler = (username: string) => {
    debounceSetName(username);
  };

  const createHandle = async () => {
    Keyboard.dismiss();
    if (data?.isValid) {
      await mutateAsync({ payload: { handleName: name } });
    }
  };

  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };
  const onPressCross = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCCreatorHandle,
      eventName: 'Cross Button',
    }).then(() => {
      if (closeBottomSheet) {
        closeBottomSheet();
      }
    });
  };

  return (
    <View style={[styles.wrapper, wrapperStyles]}>
      <Show when={!!closeBottomSheet}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<CrossIcon color={colors.steelBlue} size={dimensions[4]} />}
            onPress={onPressCross}
          />
        </View>
      </Show>
      <View style={styles.innerWrapper}>
        <View style={styles.titleView}>
          <FastImage
            style={[styles.leaves, { transform: [{ scaleX: -1 }] }]}
            source={{
              uri: 'https://res.cloudinary.com/schmooze/image/upload/v1707744695/app-assets/leaves_fyfxxs.webp',
            }}
          />
          <GradientText variant="h3">Featured Creator</GradientText>
          <FastImage
            style={styles.leaves}
            source={{
              uri: 'https://res.cloudinary.com/schmooze/image/upload/v1707744695/app-assets/leaves_fyfxxs.webp',
            }}
          />
        </View>
        <View style={styles.searchSection}>
          <Animated.View
            style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}
          >
            <ProfileIcon color={colors.steelBlue} />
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
            maxLength={30}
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
            variant="white"
            onPress={createHandle}
          />
        </View>
      </View>
    </View>
  );
};

export default CreateHandleBottomSheet;
