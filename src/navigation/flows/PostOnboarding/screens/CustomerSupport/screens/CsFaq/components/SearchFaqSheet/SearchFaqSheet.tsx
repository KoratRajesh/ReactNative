import { useState } from 'react';
import { Keyboard, View } from 'react-native';

import { BaseButton, SendIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { useKeyboardInsets, useSearchCsFaq } from '@hooks';
import TextArea from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/components/TextArea';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import styles from './styles';
import { Props } from './types';

const SearchFaqSheet = ({ onSubmitSearch }: Props) => {
  const { height } = useKeyboardInsets();
  const animatedPaddingStyle = useAnimatedStyle(() => ({
    paddingBottom: Math.max(0, height.value),
  }));

  const focusHandler = () => {
    // Manual padding handles shifting
  };
  const blurHandler = () => {
    // Manual padding handles shifting
  };

  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { refetch: searchFaq } = useSearchCsFaq({
    query: search.toLowerCase().trim(),
    enabled: false,
  });

  const onSearchFaq = async () => {
    setIsLoading(true);
    const { data } = await searchFaq();
    if (!data) return;
    Keyboard.dismiss();
    setIsLoading(false);
    onSubmitSearch(search, data);
  };

  const isDisabled = search.length < 4;

  return (
    <Animated.View style={[styles.wrapper, animatedPaddingStyle]}>
      <StyledText style={styles.header} variant="h4">
        How can we help you?
      </StyledText>
      <TextArea
        autoFocus
        multiline
        blurOnSubmit={false}
        numberOfLines={3}
        placeholder={`Describe your issue clearly...`}
        placeholderTextColor={colors.typography.tDisabled}
        onBlur={blurHandler}
        onChangeText={setSearch}
        onFocus={focusHandler}
      />
      <View style={{ marginLeft: 'auto' }}>
        <BaseButton
          iconPosition="right"
          isDisabled={isDisabled || isLoading}
          isLoading={isLoading}
          label="Send"
          size="sm"
          icon={
            <SendIcon
              fillColor={colors.common.transparent}
              size={16}
              color={
                isDisabled
                  ? colors.typography.blueDisabled
                  : colors.common.white
              }
            />
          }
          onPress={onSearchFaq}
        />
      </View>
    </Animated.View>
  );
};

export default SearchFaqSheet;
