import { Dimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  TopNavIconButton,
  PreferenceIcon,
  BottomSheet,
  BottomSheetRef,
  Show,
  OutlinedText,
} from '@components';
import { ContentLayer } from './components';
import { HeaderProfileButton } from '../../components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { useRef } from 'react';
import { UgcProfileSheet } from '../../../MatchSuggestion/components';
import { useMatchSuggestionsQuery } from '@hooks';

const SchmoozedYouMatchesScreen = ({ navigation }: Props) => {
  const { data: matchList, isFetching } = useMatchSuggestionsQuery({
    select: (data) => data.schmoozedYouMatchList,
  });
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const { width, height } = Dimensions.get('screen');
  const snapPercent = ((width + 44 + 65) * 100) / height;

  const goToProfileScreen = () => {
    navigation.navigate('UserProfile', { screen: 'UserProfileOverview' });
  };

  const goToSettingsScreen = () => {
    navigation.navigate('Settings');
  };

  const ugcRef = useRef<BottomSheetRef>(null);

  return (
    <>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <HeaderProfileButton onPress={goToProfileScreen} />
          <View style={styles.headingWrapper}>
            <OutlinedText variant="h2-pro">Schmoozed you</OutlinedText>
          </View>
          <TopNavIconButton
            size="md"
            icon={
              <PreferenceIcon color={colors.steelBlue} size={dimensions[4]} />
            }
            onPress={goToSettingsScreen}
          />
        </View>

        <ContentLayer
          isFetching={isFetching}
          matchList={matchList ?? []}
          openUgcSheet={() => ugcRef.current?.present()}
        />
      </View>
      <Show when={!!matchList}>
        <BottomSheet
          ref={ugcRef}
          snapPoints={[`${snapPercent}%`]}
          backgroundComponent={({ ...props }) => (
            <UgcProfileSheet
              imageSource={matchList![0].otherUserProfile.userMedia[0].photoUrl}
              matchName={matchList![0].otherUserProfile.firstName}
              ugcData={matchList![0].otherUserProfile.ugcUserData}
              {...props}
            />
          )}
        >
          {/* TODO: change it later. We do not want anything here and our bottom sheet should be able to handle it */}
          <View />
        </BottomSheet>
      </Show>
    </>
  );
};

export default SchmoozedYouMatchesScreen;
