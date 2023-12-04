import { ArrowIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { HeaderProfileButton } from '@navigation/flows/PostOnboarding/screens/Home/components';
import { convertBase100ToHex } from '@utils';
import { Dimensions, ScrollView } from 'react-native';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';

const CompleteProfileModal = ({ onDismiss, onPressField }) => {
  const { data: profile } = useUserDetailsQuery();

  const profileFields = [] as ProfileCompletionInfo[];

  if (profile?.userMedia && profile?.userMedia.length < 4) {
    profileFields.push({
      title: 'Upload Photos',
      info: `${profile.userMedia.length} of 4`,
      type: 'ADD',
      name: 'Gallery',
    });
  }

  if (profile?.verificationState !== 'VERIFIED') {
    profileFields.push({
      title: 'Verify Photo',
      type: 'VERIFY',
      info: '',
      name: 'Verification',
    });
  }
  console.log(profile?.work, profile?.school);
  if (
    (profile?.work?.length ?? 0) === 0 &&
    (profile?.school?.length ?? 0) === 0
  ) {
    profileFields.push({
      title: 'Add work/college',
      type: 'ADD',
      name: 'Work/College',
    });
  }

  if (profile?.hometown?.length ?? 0 == 0) {
    profileFields.push({
      title: 'Hometown',
      type: 'ADD',
      name: 'Hometown',
    });
  }

  if (profile?.languages?.length ?? 0 === 0) {
    profileFields.push({
      title: 'Languages',
      type: 'ADD',
      info: `0 of 1`,
      name: 'Languages',
    });
  }

  if ((profile?.bioPromptResponses.length ?? 0) < 2) {
    profileFields.push({
      title: 'About you',
      type: 'ADD',
      info: `${profile?.bioPromptResponses.length ?? 0} of 2 written prompts`,
      name: 'Prompts',
    });
  }

  const extraFields = [
    profile?.datingIntentions,
    profile?.religiousBelief,
    profile?.height,
    profile?.drinkingHabit,
    profile?.smokingHabit,
  ];

  const filledFields = extraFields.filter(
    (field) => !!field && field.length > 0
  );

  if (filledFields.length < 2) {
    profileFields.push({
      title: 'More about me',
      info: `0 of ${2 - filledFields.length}`,
      type: 'ADD',
      name: 'More',
    });
  }

  if ((profile?.watchlist?.length ?? 0) < 3) {
    profileFields.push({
      title: 'Bingelist',
      info: `${profile?.watchlist?.length ?? 0} of 3`,
      type: 'ADD',
      name: 'Bingelist',
    });
  }

  if ((profile?.artists?.length ?? 0) < 3) {
    profileFields.push({
      title: 'Playlist',
      info: `${profile?.artists?.length ?? 0} of 3`,
      type: 'ADD',
      name: 'Playlist',
    });
  }
  const lastField = profileFields[profileFields.length - 1].title;
  //   if()

  return (
    <View
      style={{
        flex: 1,
      }}
    >
      <Pressable
        style={{
          flex: 1,
          backgroundColor: colors.black + convertBase100ToHex(60),
          alignItems: 'center',
        }}
        onPress={onDismiss}
      />
      <View
        style={{
          position: 'absolute',
          bottom: 52,
          backgroundColor: colors.white,
          borderRadius: 20,
          width: Dimensions.get('screen').width - 40,
          gap: 12,
          alignSelf: 'center',
          paddingVertical: 12,
          paddingHorizontal: 20,
        }}
      >
        <View style={styles.wrapper}>
          <FastImage
            source={require('@images/user-profile-edit-screen/compliment-bolt.webp')}
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              height: 50,
              width: 38,
            }}
          />
          <Show when={!!profile?.userMedia}>
            <HeaderProfileButton />
          </Show>
          <View
            style={{
              flex: 1,
            }}
          >
            <StyledText
              numberOfLines={2}
              variant="b2-b"
              style={{
                color: colors.blueTypo,
              }}
            >
              Complete & verify your profile to get FREE compliments
            </StyledText>
          </View>
        </View>
        <ScrollView>
          {profileFields.map((item) => {
            return (
              <Pressable
                key={item.title}
                onPress={() => {
                  onPressField(item.name);
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginVertical: 16,
                  }}
                >
                  <View
                    style={{
                      gap: 4,
                    }}
                  >
                    <StyledText>{item.title}</StyledText>
                    <Show when={!!item.info}>
                      <StyledText
                        variant="b2-m"
                        style={{
                          color: colors.mediumGray,
                        }}
                      >
                        {item.info}
                      </StyledText>
                    </Show>
                  </View>
                  <View style={{ flex: 1 }} />
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: dimensions[1],
                    }}
                  >
                    <StyledText
                      style={{
                        color: colors.blueTypo,
                      }}
                    >
                      {item.type === 'ADD' ? 'Add' : 'Verify'}
                    </StyledText>
                    <ArrowIcon color={colors.blueTypo} size={12} />
                  </View>
                </View>
                {item.title != lastField ? (
                  <View
                    style={{
                      width: '100%',
                      height: 1.2,
                      backgroundColor: colors.divider2,
                    }}
                  />
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
};

type ProfileCompletionInfo = {
  title: string;
  info?: string;
  type: 'ADD' | 'VERIFY';
  name: string;
};

export default CompleteProfileModal;
