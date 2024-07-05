import {
  BackWithShaftIcon,
  BaseButton,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import { FlatList } from 'react-native-gesture-handler';
import { ProfileCard } from './components';
import { Props } from './types';
import { useDeleteConnectedAccounts } from '@hooks';

const MultipleAccModal = ({ data, onClose, onSelectUser }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const { mutate, isLoading } = useDeleteConnectedAccounts({
    onSuccess: () => {
      onClose();
    },
  });

  const navigateToPrevScreen = () => {
    onClose();
  };
  const identifyStringType = (input: string): 'phone' | 'email' | 'unknown' => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\+?[1-9]\d{1,14}$/; // E.164 format for international phone numbers

    if (emailRegex.test(input)) {
      return 'email';
    } else if (phoneRegex.test(input)) {
      return 'phone';
    } else {
      return 'unknown';
    }
  };
  const onPressProfile = (userLoginMethod: string) => {
    const type = identifyStringType(userLoginMethod);
    onSelectUser(userLoginMethod, type);
  };
  const onPressDeleteAll = async () => {
    const userIds = data.map((profile) => profile.userId);
    const payload = userIds.map((userId) => {
      return {
        user_id: userId,
        payload: {
          event: 'SOFT_DELETE' as 'SOFT_DELETE' | 'DELETE_FEEDBACK' | 'RESET',
          reason: 'Connected account',
          reasonMoreText: 'Deleting Connected accounts',
        },
      };
    });
    await mutate({ data: payload });
  };
  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[4]} />}
            onPress={navigateToPrevScreen}
          />
        </View>
        <View style={styles.innerWrapper}>
          <View style={styles.contentWrapper}>
            <View style={styles.upperWrapper}>
              <View style={styles.textWrapper}>
                <StyledText style={styles.text} variant="h3">
                  Delete existing accounts to create a new account
                </StyledText>
                <StyledText
                  style={[styles.text, { color: colors.typography.onyx }]}
                  variant="h4"
                >
                  You have {data.length} active profiles
                </StyledText>
              </View>
              <FlatList
                horizontal
                contentContainerStyle={styles.list}
                data={data}
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <ProfileCard
                    profile={item}
                    onPressLogin={() => onPressProfile(item.userLoginMethod)}
                  />
                )}
              />
            </View>
            <View style={styles.bottomWrapper}>
              <StyledText style={styles.text} variant="b2-m">
                Your existing accounts must be deleted before creating new one
                from this device
              </StyledText>
              <BaseButton
                isDisabled={isLoading}
                isLoading={isLoading}
                label="Delete all active profiles"
                onPress={onPressDeleteAll}
              />
            </View>
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default MultipleAccModal;
