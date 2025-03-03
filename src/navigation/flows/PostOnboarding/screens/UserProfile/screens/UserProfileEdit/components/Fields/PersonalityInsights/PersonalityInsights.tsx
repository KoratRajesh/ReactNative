import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { FieldRef } from '../types';
import { Props } from './types';
import { Dimensions, Platform, Pressable, View } from 'react-native';
import styles from './styles';
import { EyeIcon, PlusIcon, StyledText } from '@components';
import { colors } from '@foundation';
import FastImage from 'react-native-fast-image';
import {
  calculateItemWitdh,
  gutter,
} from '@navigation/flows/PostOnboarding/screens/UGC/screens/UgcMemePreview/gridCalculator';
import { FlatList } from 'react-native-gesture-handler';

const itemWidth = calculateItemWitdh(20, 6, Dimensions.get('screen').width);
const PersonalityInsightsField = forwardRef<FieldRef, Props>(
  ({ onTapAddNewInsite, onTapreorder }, ref) => {
    const openSheet = () => {
      // onTapAddNewInsite();
    };
    useImperativeHandle(ref, () => ({ onAddField: openSheet }));
    const data = [1, 2, 3, 4, 5];

    const [currentIndex, setCurrentIndex] = useState(0);
    console.log(currentIndex); //TODO:
    const viewabilityConfig = useRef({
      minimumViewTime: 100,
      itemVisiblePercentThreshold: 70,
    }).current;

    const onViewableItemsChanged = useCallback(({ viewableItems }) => {
      if (viewableItems.length > 0) {
        setCurrentIndex(viewableItems[0].index);
      }
    }, []);

    const renderItem = ({ item }) => {
      return (
        <View>
          <Pressable
            key={item.externalId}
            style={styles.tileWrapper}
            // onPress={() => onPressItem(item, index)}
          >
            <View style={styles.tile}>
              <FastImage
                resizeMode="contain"
                source={require('@images/meme-personality-insights/pi_card_bg.webp')}
                style={styles.image}
              />
            </View>
          </Pressable>
        </View>
      );
    };

    return (
      <View style={styles.wrapper}>
        <View style={styles.headerWrapper}>
          <View style={styles.header}>
            <StyledText style={styles.headingText} variant="h3">
              My personality
            </StyledText>
            <StyledText style={styles.headingText} variant="b2-m">
              Added 1/10
            </StyledText>
          </View>
          <StyledText style={styles.subtitleText} variant="b2-m">
            Show a glimpse of your personality on your profile
          </StyledText>
        </View>
        <View style={styles.contentWrapper}>
          <View style={styles.header}>
            <Pressable style={styles.headerButton} onPress={onTapreorder}>
              <EyeIcon color={colors.primary.yaleBlue} />
              <StyledText style={styles.title} variant="b2-m">
                Reorder
              </StyledText>
            </Pressable>
            <Pressable style={styles.headerButton} onPress={onTapAddNewInsite}>
              <PlusIcon color={colors.primary.yaleBlue} />
              <StyledText style={styles.title} variant="b2-m">
                Add
              </StyledText>
            </Pressable>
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
      </View>
    );
  }
);

export default PersonalityInsightsField;
