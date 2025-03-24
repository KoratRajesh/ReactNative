import {
  BaseButton,
  CrossIcon,
  ScreenFrame,
  Show,
  StyledText,
  TickIcon,
  TopNavIconButton,
} from '@components';
import { colors, dimensions, GTMaruFont } from '@foundation';
import { Dimensions, Pressable, ScrollView, View } from 'react-native';
import { useFetchInitData } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { styles } from './styles';
import { Props } from './types';
import { useState } from 'react';
import RenderHTML from 'react-native-render-html';
import FastImage from 'react-native-fast-image';

const FcUgcGuidelinesWrapper = ({
  showHeader = true,
  onHeaderButtonPress,
  onProceed,
  screen,
}: Props) => {
  const [isCheckboxSelected, setIsCheckboxSelected] = useState(false);
  const { data } = useFetchInitData();
  const ugcTncAccepted = data?.userAppConfig?.ugcTncAccepted ?? false;
  const isEnable = isCheckboxSelected || screen === 'tnc' || ugcTncAccepted;
  const title =
    screen === 'tnc'
      ? 'Ok, got it'
      : ugcTncAccepted
      ? 'Ok, got it'
      : 'Continue';
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };

  const selectedStyles = {
    borderColor: isCheckboxSelected
      ? colors.common.transparent
      : colors.typography.tDisabled,
    borderWidth: isCheckboxSelected ? 0 : dimensions[1] / 2,
    backgroundColor: isCheckboxSelected
      ? colors.primary.yaleBlue
      : colors.common.white,
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <Show when={showHeader}>
          <View style={styles.header}>
            <TopNavIconButton
              icon={
                <CrossIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[5]}
                />
              }
              onPress={onHeaderButtonPress}
            />
          </View>
        </Show>
        <View style={styles.innerWrapper}>
          <View style={styles.listHeaderComponent}>
            <FastImage
              resizeMode="contain"
              source={require('@images/UGCFlow/TnCBadge.webp')}
              style={styles.image}
            />
            <StyledText style={styles.headerText} variant="h3">
              {screen === 'tnc'
                ? 'Terms & Conditions'
                : 'Schmooze’s Content Guidelines'}
            </StyledText>
          </View>
          <ScrollView
            // bounces={false}
            showsVerticalScrollIndicator={false}
            style={{
              marginBottom: !ugcTncAccepted && screen === 'guidelines' ? 60 : 0,
            }}
          >
            <RenderHTML
              baseStyle={{ color: colors.typography.onyx }}
              contentWidth={Dimensions.get('screen').width}
              systemFonts={[GTMaruFont.Medium]}
              source={{
                html:
                  screen === 'tnc'
                    ? data?.ugcCreatorFaqData?.termsAndConditions ?? ''
                    : data?.ugcCreatorFaqData?.guidelines ?? '',
              }}
              tagsStyles={{
                p: styles.faqText,
                ol: { paddingLeft: 16 },
                li: {
                  fontFamily: GTMaruFont.Medium,
                  marginBottom: 10,
                },
                span: {
                  color: colors.typography.vampireBlack,
                  fontWeight: 'bold',
                },
              }}
            />
          </ScrollView>
          <Show when={!ugcTncAccepted && screen === 'guidelines'}>
            <View style={styles.guidlineCheckbox}>
              <Pressable
                style={[styles.checkBoxWrap, selectedStyles]}
                onPress={() => {
                  setIsCheckboxSelected(!isCheckboxSelected);
                }}
              >
                <Show when={isCheckboxSelected}>
                  {<TickIcon color={colors.common.white} />}
                </Show>
              </Pressable>
              <StyledText variant="b1-m">
                I have read the content guidelines
              </StyledText>
            </View>
          </Show>
        </View>
        <View style={styles.buttonWrapper}>
          <BaseButton
            isDisabled={!isEnable}
            label={title}
            onPress={onProceed}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default FcUgcGuidelinesWrapper;
