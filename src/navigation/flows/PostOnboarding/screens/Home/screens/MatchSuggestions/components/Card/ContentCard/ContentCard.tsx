import { useRef } from 'react';
import { Image, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { ScrollView } from 'react-native-gesture-handler';

import {
  BasicUserDetails,
  BottomSheetRef,
  FloatingButton,
  HumorMatchCard,
  HumorMatchInfoSheet,
  HumorMatchLabel,
  LocationIcon,
  ProfileLabelValueField,
  ProfilePicTile,
  ScrollIndicator,
  Show,
  WavyDivider,
} from '@components';
import ActionSection from '../../ActionSection';
import SchmoozedYouTag from '../../SchmoozedYouTag';
import {
  BingeListField,
  MemesField,
  MusicListField,
  PhotoDumpField,
  PromptAnswerField,
} from '../../Fields';

import { useScrollPercent, useUserDetailsQuery } from '@hooks';

import { getAge } from '@utils';
import { getHasData } from '../../../utils';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { CardContentProps, Props } from './types';

const Card = ({ isOnTop = false, data, onAction }: Props) => {
  const floatingButtonOpacity = useSharedValue(1);
  const floatingButtonStyle = useAnimatedStyle(() => {
    return {
      display: floatingButtonOpacity.value === 0 ? 'none' : 'flex',
      opacity: floatingButtonOpacity.value,
    };
  });

  const { scrollPercent, updateScrollPercent } = useScrollPercent({
    onUpdate: (percent) => {
      const isVisible = percent < 90;
      floatingButtonOpacity.value = withTiming(isVisible ? 1 : 0, {
        duration: 100,
      });
    },
  });
  const schmoozeMatch = () => onAction('schmooze');
  const snoozeMatch = () => onAction('snooze');

  const wrapperStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateY: withTiming(isOnTop ? 0 : dimensions[10]) },
        { scale: withTiming(isOnTop ? 1 : 0.9) },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.wrapper,
        isOnTop ? styles.shadowWrapper : null,
        wrapperStyle,
      ]}
    >
      <ScrollView
        bounces={false}
        contentContainerStyle={styles.imageWrapper}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={styles.list}
        onScroll={updateScrollPercent}
      >
        <Content data={data} />
        <ActionSection onSchmooze={schmoozeMatch} onSnooze={snoozeMatch} />
      </ScrollView>

      <View style={styles.scrollIndicatorWrapper}>
        <ScrollIndicator scrollPercentProgress={scrollPercent} />
      </View>

      <Animated.View style={[styles.floatingButton, floatingButtonStyle]}>
        <FloatingButton
          icon={
            <Image
              source={require('@images/common/schmooze.webp')}
              style={styles.floatingButtonIcon}
            />
          }
          onPress={schmoozeMatch}
        />
      </Animated.View>
    </Animated.View>
  );
};

const Content = ({ data }: CardContentProps) => {
  const { data: selfPhotoUrl = '' } = useUserDetailsQuery({
    select: (data) => data.profilePhotoUrl,
    notifyOnChangeProps: ['data'],
  });

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openSheet = () => {
    if (bottomSheetRef.current) {
      bottomSheetRef.current.present();
    }
  };

  return (
    <View>
      <View>
        <ProfilePicTile url={data.profilePhotoUrl}>
          <BasicUserDetails
            age={getAge(data.dob)}
            name={data.firstName}
            pronouns={data.pronouns}
          >
            <HumorMatchLabel matchPercent={data.humorMatchPercent} />
          </BasicUserDetails>
        </ProfilePicTile>
        <Show when={data.hasSchmoozed}>
          <View style={styles.schmoozedYouTag}>
            <SchmoozedYouTag />
          </View>
        </Show>
      </View>

      <View style={styles.fieldsWrapper}>
        {/* Work */}
        <Show when={!!data.work}>
          <ProfileLabelValueField
            title={data.work!}
            icon={
              <Image
                source={require('@images/common/briefcase.webp')}
                style={styles.fieldIcon}
              />
            }
          />
        </Show>

        {/* TODO: Add "match note" card */}

        {/* Humor Match */}
        <HumorMatchCard
          matchPicUrl={data.profilePhotoUrl}
          matchReasons={data.matchReasons}
          percent={data.humorMatchPercent}
          seedList={data.memeSeeds}
          selfPicUrl={selfPhotoUrl}
          onInfoIconPress={openSheet}
        />

        {/* Photo Dump */}
        <Show when={getHasData(data.gallery)}>
          <>
            <WavyDivider />
            <PhotoDumpField data={data.gallery!} />
          </>
        </Show>

        {/* Bio & Prompt */}
        <Show when={getHasData(data.bio) && getHasData(data.prompt)}>
          <>
            <WavyDivider />
            <PromptAnswerField answer={data.bio!} prompt={data.prompt!} />
          </>
        </Show>

        {/* Memes */}
        <Show when={getHasData(data.memes)}>
          <>
            <WavyDivider />
            <MemesField data={data.memes!} />
          </>
        </Show>

        {/* Watchlist */}
        <Show when={getHasData(data.watchlist)}>
          <>
            <WavyDivider />
            <BingeListField data={data.watchlist!} />
          </>
        </Show>

        {/* Music List */}
        <Show when={getHasData(data.artists)}>
          <>
            <WavyDivider />
            <MusicListField data={data.artists!} />
          </>
        </Show>

        {/* School/location divider */}
        <Show when={getHasData(data.school) || getHasData(data.location)}>
          <WavyDivider />
        </Show>

        {/* School */}
        <Show when={getHasData(data.school)}>
          {/* TODO: Add degree. */}
          <ProfileLabelValueField
            title={data.school!}
            icon={
              <Image
                source={require('@images/common/school.webp')}
                style={styles.fieldIcon}
              />
            }
          />
        </Show>

        {/* Location */}
        <Show when={getHasData(data.location)}>
          <ProfileLabelValueField
            title={data.location!}
            icon={
              <LocationIcon
                color={colors.trexPurple}
                fillColor={colors.periwinklePurple}
              />
            }
          />
        </Show>

        {/* Humor Match Info Sheet */}
        <HumorMatchInfoSheet ref={bottomSheetRef} />
      </View>
    </View>
  );
};

export default Card;
