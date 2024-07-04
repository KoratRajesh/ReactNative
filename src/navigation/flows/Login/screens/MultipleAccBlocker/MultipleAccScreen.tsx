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

const data = [
  {
    userId: 1,
    firstName: 'John',
    age: 32,
    userLoginMethod: 'google',
    photoUrl:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_d2640a74-bd2f-4d74-b977-c892ab69aa0a.jpg',
  },
  {
    userId: 2,
    firstName: 'Alice',
    age: 25,
    userLoginMethod: 'email',
    photoUrl:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_d2640a74-bd2f-4d74-b977-c892ab69aa0a.jpg',
  },
  {
    userId: 2,
    firstName: 'Alice',
    age: 25,
    userLoginMethod: 'email',
    photoUrl:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_d2640a74-bd2f-4d74-b977-c892ab69aa0a.jpg',
  },
  {
    userId: 2,
    firstName: 'Alice',
    age: 25,
    userLoginMethod: 'email',
    photoUrl:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_d2640a74-bd2f-4d74-b977-c892ab69aa0a.jpg',
  },
  {
    userId: 2,
    firstName: 'Alice',
    age: 25,
    userLoginMethod: 'email',
    photoUrl:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_d2640a74-bd2f-4d74-b977-c892ab69aa0a.jpg',
  },
  {
    userId: 2,
    firstName: 'Alice',
    age: 25,
    userLoginMethod: 'email',
    photoUrl:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_d2640a74-bd2f-4d74-b977-c892ab69aa0a.jpg',
  },
  {
    userId: 2,
    firstName: 'Alice',
    age: 25,
    userLoginMethod: 'email',
    photoUrl:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_d2640a74-bd2f-4d74-b977-c892ab69aa0a.jpg',
  },
  {
    userId: 2,
    firstName: 'Alice',
    age: 25,
    userLoginMethod: 'email',
    photoUrl:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_d2640a74-bd2f-4d74-b977-c892ab69aa0a.jpg',
  },
  {
    userId: 2,
    firstName: 'Alice',
    age: 25,
    userLoginMethod: 'email',
    photoUrl:
      'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_d2640a74-bd2f-4d74-b977-c892ab69aa0a.jpg',
  },
  // {
  //   userId: 3,
  //   firstName: 'Michael',
  //   age: 41,
  //   userLoginMethod: 'facebook',
  //   photoUrl:
  //     'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_d2640a74-bd2f-4d74-b977-c892ab69aa0a.jpg',
  // },
];

const MultipleAccScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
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
                data={data}
                renderItem={({ item }) => <ProfileCard profile={item} />}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  gap: 20,
                  paddingLeft: 20,
                  paddingRight: 20,
                }}
              />
            </View>
            <View style={styles.bottomWrapper}>
              <StyledText style={styles.text} variant="b2-m">
                Your existing accounts must be deleted before creating new one
                from this device
              </StyledText>
              <BaseButton label="Delete all active profiles" />
            </View>
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default MultipleAccScreen;
