import { Pressable, View } from 'react-native';
import styles from './styles';
import { ArrowIcon, Divider, Show, StyledText, TextButton } from '@components';
import { colors, dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import React, { useEffect, useMemo, useRef } from 'react';
import { ProfileProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components/Avatar';
import FastImage from 'react-native-fast-image';
import { Props } from './types';
import { EditProfileSectionEnum } from '@navigation/flows/PostOnboarding/screens/UserProfile/types';
import { ScrollView } from 'react-native-gesture-handler';
const initialData = {
  photos: {
    maxCount: 5,
    currentCount: 1,
  },
  prompts: {
    maxCount: 2,
    currentCount: 0,
  },
  aboutMe: {
    maxCount: 5,
    currentCount: 0,
  },
  bingelist: {
    maxCount: 4,
    currentCount: 0,
  },
  artists: {
    maxCount: 4,
    currentCount: 0,
  },
};
const EditProfileCard = ({ navigateToEditProfile }: Props) => {
  const { data: profile } = useUserDetailsQuery({});
  const profileDetails = useMemo(() => {
    if (!profile) return initialData;
    const moreSections = [
      'datingIntentions',
      'smokingHabit',
      'drinkingHabit',
      'height',
      'religiousBelief',
    ];
    let filledMoreSections = 0;
    for (let i = 0; i < moreSections.length; i++) {
      const element = profile[moreSections[i]];
      if (element && element.length > 0) filledMoreSections++;
    }
    return {
      photos: {
        maxCount: 5,
        currentCount: profile.userMedia.length,
      },
      prompts: {
        maxCount: 2,
        currentCount: profile.bioPromptResponses.length,
      },
      aboutMe: {
        maxCount: 5,
        currentCount: filledMoreSections,
      },
      bingelist: {
        maxCount: 4,
        currentCount: profile.watchlist?.length ?? 0,
      },
      artists: {
        maxCount: 4,
        currentCount: profile.artists?.length ?? 0,
      },
    };
  }, [profile]);
  const onPress = (section: EditProfileSectionEnum) => {
    navigateToEditProfile(section);
  };
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    setTimeout(() => {
      scrollRef.current?.flashScrollIndicators();
    }, 1000);
  }, []);

  return (
    <View style={styles.innerCard}>
      <View style={styles.imageTile}>
        <View style={styles.circleWrapper}>
          <View style={styles.imageWrapper}>
            <ProfileProgressRing />
            <FastImage
              style={styles.image}
              source={{
                uri:
                  (profile && profile.userMedia.length > 0
                    ? profile.userMedia[0].photoUrl
                    : '') ?? '',
              }}
            />
          </View>
          <View style={styles.tagWrapper}>
            <StyledText variant="b2-m">
              {profile?.profileCompletionPercentage}% completed
            </StyledText>
          </View>
        </View>
      </View>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ gap: dimensions[4] }}
      >
        <Show
          when={
            profileDetails.photos.maxCount > profileDetails.photos.currentCount
          }
        >
          <>
            <SectionWithCount
              header="Upload Photos"
              subHeader={`${profileDetails.photos.currentCount} of ${profileDetails.photos.maxCount}`}
              onPress={() => onPress('photos')}
            />
            <SectionDivider />
          </>
        </Show>
        <Show when={profile?.verificationState !== 'VERIFIED'}>
          <>
            <SectionWithoutCount
              header="Verify photo"
              label="Verify"
              onPress={() => onPress('verify')}
            />
            <SectionDivider />
          </>
        </Show>
        <Show
          when={
            (profile?.school?.length ?? 0) < 1 ||
            (profile?.work?.length ?? 0) < 1
          }
        >
          <>
            <SectionWithoutCount
              header="Add work/college"
              label="Add"
              onPress={() => onPress('profession')}
            />
            <SectionDivider />
          </>
        </Show>
        <Show when={(profile?.hometown?.length ?? 0) < 1}>
          <>
            <SectionWithoutCount
              header="Hometown"
              label="Add"
              onPress={() => onPress('hometown')}
            />
            <SectionDivider />
          </>
        </Show>
        <Show
          when={
            profileDetails.prompts.maxCount >
            profileDetails.prompts.currentCount
          }
        >
          <>
            <SectionWithCount
              header="About you"
              subHeader={`${profileDetails.prompts.currentCount} of ${profileDetails.prompts.maxCount}`}
              onPress={() => onPress('prompts')}
            />
            <SectionDivider />
          </>
        </Show>
        <Show
          when={
            profileDetails.aboutMe.maxCount >
            profileDetails.aboutMe.currentCount
          }
        >
          <>
            <SectionWithCount
              header="More About me"
              subHeader={`${profileDetails.aboutMe.currentCount} of ${profileDetails.aboutMe.maxCount}`}
              onPress={() => onPress('aboutMe')}
            />
            <SectionDivider />
          </>
        </Show>
        <Show
          when={
            profileDetails.bingelist.maxCount >
            profileDetails.bingelist.currentCount
          }
        >
          <>
            <SectionWithCount
              header="Bingelist"
              subHeader={`${profileDetails.bingelist.currentCount} of ${profileDetails.bingelist.maxCount}`}
              onPress={() => onPress('bingelist')}
            />
            <SectionDivider />
          </>
        </Show>
        <Show
          when={
            profileDetails.artists.maxCount >
            profileDetails.artists.currentCount
          }
        >
          <SectionWithCount
            header="Playlsit"
            subHeader={`${profileDetails.artists.currentCount} of ${profileDetails.artists.maxCount}`}
            onPress={() => onPress('artists')}
          />
        </Show>
      </ScrollView>
    </View>
  );
};
const SectionDivider = React.memo(() => {
  return (
    <View style={{ paddingHorizontal: 12 }}>
      <Divider color={colors._newColors.divider.dividerBlueDiv} />
    </View>
  );
});
const SectionWithCount = React.memo(
  ({
    header,
    onPress,
    subHeader,
  }: {
    header: string;
    onPress: () => void;
    subHeader: string;
  }) => {
    return (
      <Pressable style={styles.section} onPress={onPress}>
        <View style={{ gap: 4 }}>
          <StyledText>{header}</StyledText>
          <StyledText
            style={{ color: colors._newColors.typography.onyx }}
            variant="b2-m"
          >
            {subHeader}
          </StyledText>
        </View>
        <View>
          <TextButton
            icon={<ArrowIcon />}
            iconPosition="right"
            label="Add"
            onPress={onPress}
          />
        </View>
      </Pressable>
    );
  }
);
const SectionWithoutCount = React.memo(
  ({
    header,
    onPress,
    label,
  }: {
    header: string;
    onPress: () => void;
    label: string;
  }) => {
    return (
      <Pressable style={styles.section} onPress={onPress}>
        <StyledText>{header}</StyledText>
        <TextButton
          icon={<ArrowIcon />}
          iconPosition="right"
          label={label}
          onPress={onPress}
        />
      </Pressable>
    );
  }
);
export default EditProfileCard;
