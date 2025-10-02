import { HighlightedText, StyledText } from '@components';

import { ScrollView } from 'react-native-gesture-handler';
import { View } from 'react-native';
import { colors } from '@foundation';
import React from 'react';

const CouponDetails = () => {
  const data = {
    'Coupon details': [
      {
        text: 'Get Flat 10% OFF upto 300 Off on Swiggy Dineout',
        highlight: 'Flat 10% OFF upto 300 Off on Swiggy Dineout',
      },
      {
        text: 'Valid on transaction amount of ₹1000 or more (after deduction of restaurant discounts).',
        highlight: '',
      },
      {
        text: 'Valid from Nov 11 12:01 AM to Nov 17 11:59 PM',
        highlight: 'Nov 11 12:01 AM to Nov 17 11:59 PM',
      },
    ],
    'How to use': [
      {
        text: 'After enjoying your meal at the restaurant, open Dineout section on the Swiggy App',
        highlight: '',
      },
      {
        text: 'Type the Restaurant name in the search bar and choose the restaurant',
        highlight: '',
      },
      {
        text: 'On the Restaurant Page, click Pay Bill Now and',
        highlight: '',
      },
      {
        text: `Enter the amount shown in the bill and click 'Apply Offers and Pay'`,
        highlight: '',
      },
      {
        text: `Type ‘DO300’ and then click 'Apply'. You will see the final Bill Amount at the bottom`,
        highlight: 'DO300',
      },
      {
        text: `Click 'Proceed to Pay' and pay via your preferred payment partner`,
        highlight: '',
      },
    ],
    'Terms and Conditions': [
      {
        text: 'Get Flat 10% OFF upto 300',
        highlight: '',
      },
      {
        text: 'Valid only once per user',
        highlight: '',
      },

      {
        text: 'Discount can be availed on transaction amount of ₹1000 or more (after deduction of restaurant discounts)',
        highlight: '',
      },
      {
        text: 'This offer cannot be clubbed with any other offers running on Swiggy Dineout',
        highlight: '',
      },
      { text: 'Other TnCs may apply', highlight: '' },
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
            {data[key].map((item) => {
              return (
                <HighlightedText
                  key={item.text}
                  color={colors.primary.blueShadesBlue_4}
                  colorVariant="b2-m"
                  coloredWords={[item.highlight]}
                  normalColor={colors.typography.onyx}
                  text={'\u2022 ' + item.text}
                  variant="b2-m"
                  style={{
                    marginTop: 12,
                  }}
                />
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

export default React.memo(CouponDetails);
