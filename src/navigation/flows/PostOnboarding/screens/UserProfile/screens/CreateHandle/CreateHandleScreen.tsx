import {
  BaseButton,
  CrossIcon,
  GradientText,
  ProfileIcon,
  ScreenFrame,
  StyledText,
  TextField,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { styles } from './styles';
import type { Props } from './types';
import Animated from 'react-native-reanimated';
import { useState } from 'react';
import { debounce } from '@utils';
import { useUserDetailsMutation, useValidateMemeHandle } from '@hooks';
import { Image } from 'expo-image';

const CreateHandleScreen = ({ navigation }: Props) => {
  const { isLoading, mutateAsync } = useUserDetailsMutation({
    onSuccess: () => {
      navigation.navigate('UGC', { screen: 'MemeProfile' });
    },
  });
  const { top, bottom } = useSafeAreaInsets();
  const [name, setName] = useState('');
  const { data } = useValidateMemeHandle({ query: name });

  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const debounceSetName = debounce('createMemeHandle', setName, 500);
  const changeHandler = (username: string) => {
    debounceSetName(username);
  };

  const createHandle = async () => {
    if (data?.isValid) {
      await mutateAsync({ ugcHandleName: name });
    }
  };

  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={[styles.wrapper, wrapperStyles, buttonWrapperStyle]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<CrossIcon color={colors.steelBlue} size={dimensions[4]} />}
            onPress={navigateToPrevScreen}
          />
        </View>
        <View style={styles.innerWrapper}>
          <View style={styles.titleView}>
            <Image
              source={require('@images/UGCFlow/leaves.webp')}
              style={[styles.leaves, { transform: [{ scaleX: -1 }] }]}
            />
            <GradientText variant="h4">Featured Creator</GradientText>
            <Image
              source={require('@images/UGCFlow/leaves.webp')}
              style={styles.leaves}
            />
          </View>
          <View style={styles.searchSection}>
            <Animated.View
              style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}
            >
              <ProfileIcon color={colors.steelBlue} />
              <StyledText variant="h4">Create your handle name</StyledText>
            </Animated.View>
            <TextField
              autoFocus
              icon={<StyledText style={styles.textIcon}>@</StyledText>}
              invalidFeedbackText={data?.reason ?? ''}
              isInvalid={!(data?.isValid ?? true)}
              maxLength={30}
              placeholder="Your first name"
              variant="experimental"
              onChangeText={changeHandler}
            />
          </View>
          <View style={styles.buttonWrapper}>
            <BaseButton
              isDisabled={!(data?.isValid ?? false) || isLoading}
              isLoading={isLoading}
              label="Create"
              size="sm"
              variant="white"
              onPress={createHandle}
            />
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default CreateHandleScreen;
