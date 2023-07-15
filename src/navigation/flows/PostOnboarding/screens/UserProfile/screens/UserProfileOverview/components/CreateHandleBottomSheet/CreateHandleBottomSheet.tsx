import {
  TopNavIconButton,
  BaseButton,
  CrossIcon,
  GradientText,
  ProfileIcon,
  StyledText,
  TextField,
} from '@components';
import { colors, dimensions } from '@foundation';
import { Animated, Keyboard, View } from 'react-native';
import { styles } from './styles';
import { Image } from 'expo-image';
import { useUserDetailsMutation, useValidateMemeHandle } from '@hooks';
import { useState } from 'react';
import { debounce } from '@utils';

const CreateHandleBottomSheet = ({ navigateToPrevScreen, onSuccess }) => {
  const { isLoading, mutateAsync } = useUserDetailsMutation({
    onSuccess,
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
      await mutateAsync({ ugcHandleName: name });
    }
  };
  return (
    <View style={[styles.wrapper, wrapperStyles]}>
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
          <GradientText variant="h3">Featured Creator</GradientText>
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
            <StyledText variant="h4">Create your handle</StyledText>
          </Animated.View>
          <TextField
            autoFocus
            autoCapitalize="none"
            icon={<StyledText style={styles.textIcon}>@</StyledText>}
            invalidFeedbackText={data?.reason ?? ''}
            isInvalid={!(data?.isValid ?? true)}
            keyboardType="url"
            maxLength={30}
            placeholder="Your handle"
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
  );
};

export default CreateHandleBottomSheet;
