import { useCallback, useRef } from 'react';
import {
  Dimensions,
  Platform,
  Pressable,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import FastImage from 'react-native-fast-image';

import {
  calculateItemWitdh,
  gutter,
} from '@navigation/flows/PostOnboarding/screens/UGC/screens/UgcMemePreview/gridCalculator';
import { AllUgcMemesSheet } from '@navigation/flows/PostOnboarding/screens/UGC/components';

import {
  ArrowIcon,
  BottomSheet,
  BottomSheetRef,
  Show,
  StyledText,
  TextButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import ComplimentSection from '../../ComplimentSection';

import { Blurhash } from 'react-native-blurhash';
import styles from './styles';
import type { Props } from './types';
import { NewUgcMeme } from '@types';
import { useNavigation } from '@react-navigation/native';
import { MatchSuggestionScreenNavigationProp } from '@navigation/flows/PostOnboarding/screens/MatchSuggestion/screens/SuggestionScreen/types';

const itemWidth = calculateItemWitdh(20, 6, Dimensions.get('screen').width);

const UgcMemesField = ({
  data,
  ownerName,
  variant,
  flow,
  totalCount,
}: // onSnapToIndex,
// otherUserId,
Props) => {
  const navigation = useNavigation<MatchSuggestionScreenNavigationProp>();
  const otherUserID = 465838;

  const navigateToMemesPreview = useCallback(
    (index: number) => {
      navigation.navigate('MyMemesPreview', {
        otherUserId: otherUserID,
        index,
        flow: variant === 'green' ? 'pendingMatch' : 'schmoozedYou',
      });
    },
    [navigation, variant]
  );

  const allMemesSheet = useRef<BottomSheetRef>(null);
  const sheetTitle = `${ownerName}'s memes`;
  const backgroundStyles = {
    backgroundColor: variant === 'blue' ? colors.paleBlue : colors.darkGreen,
  };
  const bottomBorderStyles: ViewStyle = {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  };
  const onPressItem = useCallback(
    (item: NewUgcMeme, index: number) => {
      navigateToMemesPreview(index);
    },
    [navigateToMemesPreview]
  );

  const presentAllMemesSheet = () => allMemesSheet.current?.present();

  const onPressViewAll = () => {
    if (flow === 'match') {
      presentAllMemesSheet();
    } else {
      navigation.navigate('UGC', {
        screen: 'MemeProfile',
        params: { canGoBack: true },
      });
    }
  };

  const renderItem = ({ item, index }) => {
    return (
      <Pressable
        key={item.externalId}
        style={styles.tileWrapper}
        onPress={() => onPressItem(item, index)}
      >
        <View style={[styles.tile, { width: itemWidth }]}>
          <Blurhash
            blurhash={item.contentBlurhash}
            style={StyleSheet.absoluteFillObject}
          />
          <FastImage
            resizeMode="contain"
            source={{ uri: item.thumbnailUrl }}
            style={styles.image}
          />
        </View>
      </Pressable>
    );
  };

  return (
    <View style={{ gap: 1.5 }}>
      <View
        style={[
          styles.contentWrapper,
          backgroundStyles,
          variant == 'blue' ? bottomBorderStyles : null,
        ]}
      >
        <View style={styles.header}>
          <StyledText style={styles.title} variant="h4">
            My memes (n)
          </StyledText>
          <Show when={totalCount > 4}>
            <TextButton
              colorScheme="blue"
              icon={<ArrowIcon />}
              label="View all"
              onPress={onPressViewAll}
            />
          </Show>
        </View>
        <FlatList
          disableIntervalMomentum
          horizontal
          pagingEnabled
          bounces={false}
          contentContainerStyle={{ paddingHorizontal: dimensions[11] }}
          data={data}
          decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
          renderItem={renderItem}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          snapToInterval={itemWidth + gutter}
        />
      </View>
      <Show when={variant == 'green'}>
        <ComplimentSection
          borderRadius={16}
          section="MEMES"
          variant={variant}
        />
      </Show>
      <BottomSheet ref={allMemesSheet} snapPoints={['90%']}>
        <AllUgcMemesSheet
          otherUserId={otherUserID}
          title={sheetTitle}
          variant={variant}
        />
      </BottomSheet>
    </View>
  );
};

export default UgcMemesField;
