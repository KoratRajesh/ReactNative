import FastImage from '@d11/react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef } from 'react';
import { Pressable, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CustomerSupportFaq } from '@api';
import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  SearchIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions, gradients } from '@foundation';

import { AnalyticsManager, EventEnum } from '@managers';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { CsFaqNavigationProp } from '../../types';
import SearchFaqSheet from '../SearchFaqSheet';
import styles from './styles';

const Header = () => {
  const navigation = useNavigation<CsFaqNavigationProp>();
  const queryClient = useQueryClient();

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
    queryClient.invalidateQueries({
      queryKey: QueryKeyGenerator.CsFaqs(),
      exact: true,
    });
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
      <TopNavIconButton
        icon={<BackWithShaftIcon color={colors.common.white} />}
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
