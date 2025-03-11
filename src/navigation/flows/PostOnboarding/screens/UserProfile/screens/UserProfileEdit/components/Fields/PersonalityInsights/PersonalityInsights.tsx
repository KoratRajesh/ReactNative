import { forwardRef, useCallback, useImperativeHandle, useRef } from 'react';
import { FieldRef } from '../types';
import { Props } from './types';
import { Dimensions, Platform, Pressable, View } from 'react-native';
import styles from './styles';
import {
  BottomModal,
  BottomModalRef,
  EditIcon,
  IconButton,
  PlusIcon,
  RearrangeIcon,
  Show,
  StyledText,
} from '@components';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import FastImage from 'react-native-fast-image';
import {
  calculateItemWitdh,
  gutter,
} from '@navigation/flows/PostOnboarding/screens/UGC/screens/UgcMemePreview/gridCalculator';
import { FlatList } from 'react-native-gesture-handler';
import SectionUpdateSheet from '../../SectionUpdateSheet';
import AnimatedLottieView from 'lottie-react-native';

const itemWidth = calculateItemWitdh(20, 6, Dimensions.get('screen').width);
const PersonalityInsightsField = forwardRef<FieldRef, Props>(
  ({ onTapAddNewInsite, onTapreorder, isEmpty }, ref) => {
    const lottieRef = useRef<AnimatedLottieView>(null);
    const openSheet = () => {
      // onTapAddNewInsite();
    };
    useImperativeHandle(ref, () => ({ onAddField: openSheet }));
    const data = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const menuSheetRef = useRef<BottomModalRef>(null);

    // const [currentIndex, setCurrentIndex] = useState(0);
    const viewabilityConfig = useRef({
      minimumViewTime: 100,
      itemVisiblePercentThreshold: 70,
    }).current;

    const onViewableItemsChanged = useCallback(({ viewableItems }) => {
      if (viewableItems.length > 0) {
        // setCurrentIndex(viewableItems[0].index);
      }
    }, []);

    // const [imageDimensions, setImageDimensions] = useState({
    //   height: 0,
    //   width: 0,
    // });
    // console.log(currentIndex, imageDimensions); //TODO:

    const onPressItem = useCallback((item: number, index: number) => {
      console.log(item, index);
    }, []);

    const onTapDelete = () => {
      menuSheetRef.current?.dismiss();
    };

    const onTapRearrange = () => {
      menuSheetRef.current?.dismiss();
      onTapreorder();
    };

    const renderItem = ({ item, index }) => {
      const onTapEditButton = () => {
        menuSheetRef.current?.present();
      };
      return (
        <View>
          <Pressable
            key={item.externalId}
            style={styles.tileWrapper}
            // onLayout={(e) => setImageDimensions(e.nativeEvent.layout)}
            onPress={() => onPressItem(item, index)}
          >
            <View
              style={[
                styles.tile,
                {
                  width: itemWidth,
                },
              ]}
            >
              <FastImage
                resizeMode="cover"
                source={require('@images/meme-personality-insights/temp.png')}
                style={styles.image}
              />
            </View>
          </Pressable>
          <View
            style={{
              position: 'absolute',
              right: 4,
              backgroundColor: colors.primary.yaleBlue,
              borderWidth: borderWidths.normal,
              borderRadius: borderRadii.full,
              borderColor: colors.common.white,
            }}
          >
            <IconButton
              showShadow
              colorScheme="blue"
              size="md"
              icon={
                <EditIcon color={colors.common.white} size={dimensions[2.5]} />
              }
              onPress={onTapEditButton}
            />
          </View>
        </View>
      );
    };

    return (
      <View style={styles.wrapper}>
        <View style={styles.headerWrapper}>
          <View style={styles.infoWrapper}>
            <StyledText style={styles.headingText} variant="h3">
              My personality
            </StyledText>
            <Show when={!isEmpty}>
              <StyledText style={styles.headingText} variant="b2-m">
                Added 1/10
              </StyledText>
            </Show>
          </View>
          <StyledText style={styles.subtitleText} variant="b2-m">
            Show a glimpse of your personality on your profile
          </StyledText>
        </View>
        <Show
          when={!isEmpty}
          fallback={
            <View>
              <FastImage
                resizeMode="contain"
                source={require('@images/meme-personality-insights/empty_insights.webp')}
                style={{
                  aspectRatio: 1.12,
                  height: dimensions[60],
                }}
              />
              <View
                style={{
                  height: '100%',
                  position: 'absolute',
                  aspectRatio: 0.93,
                  justifyContent: 'center',
                }}
              >
                <FastImage
                  resizeMode="contain"
                  source={require('@images/meme-personality-insights/empty_insights_BG.webp')}
                  style={{
                    height: '100%',
                    width: '100%',
                    borderRadius: borderRadii.sm,
                    position: 'absolute',
                  }}
                />
                <AnimatedLottieView
                  ref={lottieRef}
                  autoPlay
                  loop
                  cacheComposition={false}
                  source={require('@assets/lottie/personality-insights/pi_without_bg.json')}
                  speed={1.5}
                  style={styles.piLottie}
                />
                <StyledText style={styles.addPersonality} variant="b2-m">
                  Add personality insights to my profile
                </StyledText>
                <View style={styles.plusIcon}>
                  <IconButton
                    showShadow
                    colorScheme="white"
                    icon={
                      <PlusIcon
                        color={colors.primary.yaleBlue}
                        size={dimensions[3]}
                        strokeWidth={2}
                      />
                    }
                    // onPress={navigateToPrevScreen}
                  />
                </View>
              </View>
            </View>
          }
        >
          <View style={styles.contentWrapper}>
            <View style={styles.header}>
              <Show when={data.length > 1}>
                <Pressable style={styles.headerButton} onPress={onTapreorder}>
                  <RearrangeIcon color={colors.primary.yaleBlue} />
                  <StyledText style={styles.title} variant="b2-m">
                    Reorder
                  </StyledText>
                </Pressable>
              </Show>
              <Show when={data.length < 10}>
                <Pressable
                  style={styles.headerButton}
                  onPress={onTapAddNewInsite}
                >
                  <PlusIcon color={colors.primary.yaleBlue} />
                  <StyledText style={styles.title} variant="b2-m">
                    Add
                  </StyledText>
                </Pressable>
              </Show>
            </View>
            <FlatList
              disableIntervalMomentum
              horizontal
              pagingEnabled
              bounces={false}
              contentContainerStyle={styles.contentContainerStyle}
              data={data}
              decelerationRate={Platform.OS === 'ios' ? 0 : 'fast'}
              renderItem={renderItem}
              scrollEnabled={data.length > 1}
              scrollEventThrottle={16}
              showsHorizontalScrollIndicator={false}
              snapToInterval={itemWidth + gutter}
              viewabilityConfig={viewabilityConfig}
              onViewableItemsChanged={onViewableItemsChanged}
            />
          </View>
        </Show>
        <BottomModal ref={menuSheetRef}>
          <SectionUpdateSheet
            field="personality"
            removeCTA={onTapDelete}
            removeTitle="Remove this insight"
            updateCTA={onTapRearrange}
          />
        </BottomModal>
      </View>
    );
  }
);

export default PersonalityInsightsField;
