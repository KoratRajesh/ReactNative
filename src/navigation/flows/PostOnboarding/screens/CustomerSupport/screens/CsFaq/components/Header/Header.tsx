import { LinearGradient } from 'expo-linear-gradient';
import { useRef } from 'react';
import { Pressable, View, ViewStyle } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { CustomerSupportFaq } from '@api';
import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  SearchIcon,
  StyledText,
  TopNavOutlinedButton,
} from '@components';
import { colors, dimensions, gradients } from '@foundation';

import { CsFaqNavigationProp } from '../../types';
import SearchFaqSheet from '../SearchFaqSheet';
import styles from './styles';
import { AnalyticsManager, EventEnum } from '@managers';

const Header = () => {
  const navigation = useNavigation<CsFaqNavigationProp>();

  const { top } = useSafeAreaInsets();
  const wrapperStyles: ViewStyle = {
    paddingTop: Math.max(top, 48),
  };
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const onPressSearch = () => {
    bottomSheetRef.current?.present();
  };

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const closeSheet = () => {
    bottomSheetRef.current?.dismiss();
  };

  const onSubmitSearch = async (search: string, data: CustomerSupportFaq[]) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.CustomerSupport,
      eventName: 'Search FAQ',
      properties: {
        searchQuery: search,
      },
    });
    closeSheet();

    setTimeout(() => {
      navigation.navigate('CsFaqAnswer', {
        faqs: data,
        searchQuery: search,
      });
    }, 250);
  };

  return (
    <LinearGradient
      colors={gradients.extraDarkBlue}
      style={[styles.wrapper, wrapperStyles]}
    >
      <TopNavOutlinedButton
        icon={
          <BackWithShaftIcon
            color={colors.common.white}
            size={dimensions[3.5]}
          />
        }
        onPress={navigateToPreviousScreen}
      />
      <View style={styles.innerHeader}>
        <FastImage
          resizeMode="contain"
          source={require('@assets/images/customer-support/cs-faq-logo.webp')}
          style={styles.logo}
        />
        <StyledText style={styles.title} variant="h3">
          How can we help you?
        </StyledText>
        <Pressable style={styles.searchContainer} onPress={onPressSearch}>
          <View style={styles.searchbar}>
            <StyledText style={styles.searchText} variant="b1">
              Describe your issue clearly
            </StyledText>
            <SearchIcon
              color={colors.typography.blueDisabled}
              size={dimensions[4]}
            />
          </View>
        </Pressable>
      </View>
      <BottomSheet ref={bottomSheetRef}>
        <SearchFaqSheet onSubmitSearch={onSubmitSearch} />
      </BottomSheet>
    </LinearGradient>
  );
};

export default Header;
