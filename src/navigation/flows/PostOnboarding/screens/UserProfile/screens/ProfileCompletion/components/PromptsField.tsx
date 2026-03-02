import {
  Dimensions,
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import { useUserDetailsQuery } from '@hooks';
import { useCallback, useMemo, useState } from 'react';
import { IconButton, PlusIcon, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { IPrompt } from '@navigation/flows/PostOnboarding/screens/Compliment/components/Prompt/types';
import { LinearGradient } from 'expo-linear-gradient';
import SinglePrompt from '../../UserProfileEdit/components/Fields/Prompts/components/SinglePrompt';
import { Prompt } from '@types';

// type Props = {
// onTapClose: () => void;
// };
const MAX_PROMPTS = 2;

const { width } = Dimensions.get('window');

const smallW = (width - 159) / 8;
const gutter = 17;
const itemWidth = 6 * smallW + 5 * gutter;

const DOT_HEIGHT = 11;
const DOT_MARGIN_TOP = 12;
const DOT_STRIDE = DOT_HEIGHT + DOT_MARGIN_TOP;
const MIN_DOTS = 3;

const PromptCard = ({ item, type }: { item: IPrompt; type?: string }) => {
  const [dotCount, setDotCount] = useState(MIN_DOTS);
  const onTextContentLayout = useCallback((e: LayoutChangeEvent) => {
    const height = e.nativeEvent.layout.height;
    const computed = Math.ceil(height / DOT_STRIDE);
    setDotCount(Math.max(MIN_DOTS, computed));
  }, []);
  return (
    <View
      style={[
        styles.promptWrapper,
        type === 'BIO' ? styles.bioPromptWrapper : {},
      ]}
    >
      {type !== 'BIO' && (
        <FastImage
          resizeMode="contain"
          source={require('@images/common/quoteGreen.webp')}
          style={styles.quoteImage}
        />
      )}
      <View
        style={[
          styles.info,
          { flexDirection: 'row', alignItems: 'flex-start' },
        ]}
      >
        {/* Dynamic dot column — same logic as BioWidget */}
        {type === 'BIO' && (
          <View
            style={{
              justifyContent: 'flex-start',
              alignItems: 'center',
              marginRight: 8,
            }}
          >
            {[...Array(dotCount)].map((_, i) => (
              <LinearGradient
                key={i.toString()}
                colors={['#DEE2E5', '#DEE2E5']}
                end={{ x: 0, y: 0 }}
                start={{ x: 1, y: 0 }}
                style={{
                  width: 11.06,
                  height: DOT_HEIGHT,
                  borderRadius: 2.21,
                  marginTop: i === 0 ? 0 : DOT_MARGIN_TOP,
                }}
              />
            ))}
          </View>
        )}
        {/* Text content — measured for dot count */}
        <View style={{ flex: 1, gap: 8 }} onLayout={onTextContentLayout}>
          <StyledText style={styles.prompt} variant="b2-mi">
            {item.prompt}
          </StyledText>
          <StyledText numberOfLines={8} style={styles.answer} variant="h4">
            {item.response}
          </StyledText>
        </View>
      </View>
    </View>
  );
};

const PromptsField = () => {
  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      firstImage: data.userMedia[0]?.photoUrl,
      prompts: data.bioPromptResponses,
    }),
  });
  // const { mutateAsync } = useUserDetailsMutation();
  const totalPrompts = userDetails?.prompts.length ?? 0;
  //   const { data: religiousBelief = '' } = useUserDetailsQuery({
  //     select: (data) => data.religiousBelief,
  //   });

  // const onPressEdit = (item: Prompt, index: number) => {
  //   navigation.navigate('AddPrompts', {
  //     promt: item.prompt,
  //     index: index,
  //     response: item.response,
  //   });
  // };

  const onPressPickPrompt = useCallback((index: number) => {
    console.log('index', index);
    // navigation.navigate('AddPrompts', {
    //   promt: '',
    //   index: index,
    //   response: '',
    // });
  }, []);

  const renderPromptCards = useMemo(() => {
    return userDetails?.prompts.map((item) => (
      <PromptCard key={item.prompt} item={item} />
    ));
  }, [userDetails?.prompts]);

  const { data: prompts = [] } = useUserDetailsQuery({
    select: (data) => data.bioPromptResponses,
  });

  const renderAddCards = useMemo(() => {
    if (totalPrompts >= MAX_PROMPTS) return null;
    return (
      <View style={styles.addCardsWrap}>
        {totalPrompts < 1 && (
          <Pressable
            style={styles.emptyPromptWrapper}
            onPress={() => onPressPickPrompt(0)}
          >
            <IconButton
              icon={<PlusIcon color={colors.common.white} />}
              size="md"
            />
            <StyledText style={styles.pickPromptText} variant="b1-mi">
              Add your 1st prompt
            </StyledText>
          </Pressable>
        )}
        {totalPrompts < 2 && (
          <Pressable
            style={styles.emptyPromptWrapper}
            onPress={() => onPressPickPrompt(1)}
          >
            <IconButton
              icon={<PlusIcon color={colors.common.white} />}
              size="md"
            />
            <StyledText style={styles.pickPromptText} variant="b1-mi">
              Add your 2nd prompt
            </StyledText>
          </Pressable>
        )}
      </View>
    );
  }, [onPressPickPrompt, totalPrompts]);

  const onPressAi = (item: Prompt, index: number) => {
    console.log('item', item);
    console.log('index', index);
    // let type = BioPromtType.AddPromtAnswer;
    // if (item.prompt === 'Bio') {
    //   type = BioPromtType.AddBio;
    // } else if (localPrompt?.is_external) {
    //   type = BioPromtType.CreatePrompt;
    // }
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.EditProfilePrompt,
    //   eventName: "See what's missing",
    //   properties: { ...item, onboarding_mode: userData?.onboardingMode },
    // });
    // navigation.navigate('AddPrompts', {
    //   type: type,
    //   promt: item.prompt,
    //   index: index,
    //   response: item.response,
    //   showFeedbackButton: true,
    // });
  };

  const onPressEdit = (item: Prompt, index: number) => {
    console.log('item', item);
    console.log('index', index);
    // setIndex(index);
    // setLocalPrompt(item);
    // menuSheetRef.current?.present();
  };

  const renderPrompts = prompts.map((prompt, index) => {
    return (
      <SinglePrompt
        key={prompt.prompt}
        prompt={prompt}
        onPressAi={() => onPressAi(prompt, index)}
        onPressEdit={() => onPressEdit(prompt, index)}
      />
    );
  });

  return (
    <View style={styles.wrap}>
      <FieldHeader field="prompts" />
      {renderPrompts}
      {renderAddCards}
      {renderPromptCards}
    </View>
  );
};

const styles = StyleSheet.create({
  addCardsWrap: { gap: dimensions[4] },
  answer: {
    color: colors.typography.vampireBlack,
  },
  bioPromptWrapper: {
    height: undefined,
    maxWidth: Dimensions.get('window').width * 0.7,
  },
  emptyPromptWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: dimensions[3],
    borderStyle: 'dashed',
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[4],
  },
  info: { gap: dimensions[2] },
  pickPromptText: {
    color: colors.primary.yaleBlue,
    flex: 1,
  },
  prompt: { color: colors.typography.onyx },
  promptWrapper: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderColor: colors.monoVariants.chillGrey_2,
    borderRadius: borderRadii.md,
    borderWidth: borderWidths.thin,
    gap: dimensions[4],
    height: 267,
    justifyContent: 'center',
    marginRight: gutter,
    padding: dimensions[4],
    width: itemWidth,
  },
  quoteImage: {
    height: dimensions[6],
    transform: [{ scaleX: -1 }],
    width: dimensions[8],
    zIndex: 2,
  },
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

export default PromptsField;
