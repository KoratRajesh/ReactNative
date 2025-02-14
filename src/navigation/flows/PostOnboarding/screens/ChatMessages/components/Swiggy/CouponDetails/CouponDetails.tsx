import { HighlightedText, StyledText } from '@components';

import { ScrollView } from 'react-native-gesture-handler';
import { View } from 'react-native';
import { colors } from '@foundation';
import { useFetchInitData } from '@hooks';

const CouponDetails = () => {
  const { data: couponCode = 'SCHMOOZE300' } = useFetchInitData({
    select: (data) => data.swiggyValentinesCampaignDetails.couponCode,
  });

  const data = {
    'Coupon details': [
      {
        text: 'Get Flat 10% OFF upto 300 Off on Swiggy Dineout',
        highlight: 'Flat 10% OFF upto 300 Off on Swiggy Dineout',
      },
      {
        text: 'Valid on transaction amount of ₹1000 or more (after deduction of restaurant discounts).',
      },
      {
        text: 'Valid until Feb 28 11:59 PM',
        highlight: 'Feb 28 11:59 PM',
      },
    ],
    'How to use': [
      {
        text: 'After enjoying your meal at the restaurant, open Dineout section on the Swiggy App',
      },
      {
        text: 'Type the Restaurant name in the search bar and choose the restaurant',
      },
      {
        text: 'On the Restaurant Page, click Pay Bill Now and',
      },
      {
        text: `Enter the amount shown in the bill and click 'Apply Offers and Pay'`,
      },
      {
        text: `Type ${couponCode} and then click 'Apply'. You will see the final Bill Amount at the bottom`,
        highlight: couponCode,
      },
      {
        text: `Click 'Proceed to Pay' and pay via your preferred payment partner`,
      },
    ],
    'Terms and Conditions': [
      {
        text: 'Get Flat 10% OFF upto 300',
      },
      {
        text: 'Valid only once per user',
      },

      {
        text: 'Discount can be availed on transaction amount of ₹1000 or more (after deduction of restaurant discounts)',
      },
      {
        text: 'This offer cannot be clubbed with any other offers running on Swiggy Dineout',
      },
      { text: 'Other TnCs may apply' },
    ],
  };
  return (
    <ScrollView
      style={{
        paddingHorizontal: 20,
      }}
    >
      {Object.keys(data).map((key) => {
        return (
          <View
            key={key}
            style={{ marginBottom: key === 'Terms and Conditions' ? 60 : 16 }}
          >
            <StyledText
              variant="h4"
              style={{
                color: colors.typography.vampireBlack,
                marginBottom: 4,
              }}
            >
              {key}
            </StyledText>
            {data[key].map((item, index) => {
              return item.highlight ? (
                <HighlightedText
                  key={`${key}-${index}`}
                  color={colors.primary.blueShadesBlue_4}
                  colorVariant="b2-m"
                  coloredWords={[item.highlight]}
                  normalColor={colors.typography.onyx}
                  text={'\u2022 ' + item.text}
                  variant="b2-m"
                  style={{
                    marginTop: 8,
                  }}
                />
              ) : (
                <StyledText
                  key={`${key}-${index}`}
                  style={{ color: colors.typography.onyx, marginTop: 8 }}
                  variant="b2-m"
                >
                  {'\u2022 ' + item.text}
                </StyledText>
              );
            })}
            {key !== 'Terms and Conditions' && (
              <View
                style={{
                  height: 1,
                  width: '100%',
                  marginTop: 16,
                  backgroundColor: colors.divider.dividerWhiteDiv,
                }}
              />
            )}
          </View>
        );
      })}
    </ScrollView>
  );
};

export default CouponDetails;
