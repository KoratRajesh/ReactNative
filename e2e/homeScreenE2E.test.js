/* eslint-disable @typescript-eslint/no-var-requires */
/* eslint-disable no-undef */
const { openApp } = require('./utils/openApp');

describe('Home screen', () => {
  beforeEach(async () => {
    await openApp();
  });

  it('open app', async () => {
    await element(by.text('Got It')).tap();
    await element(by.text('Schmooze')).swipe('down');
    // await element(by.text('Get me in')).tap();
  });

  it('login', async () => {
    await element(by.text('Get me in')).tap();
    await element(
      by.id('Login-Login-PhoneNumberForm-InputPhoneNumber')
    ).typeText('9878787984');
    await element(by.id('Login-Login-PhoneNumberForm-NextButton')).tap();

    // these tests not required as firebase authentication has been disabled for test numbers
    // await element(by.id('Login-Login-OtpForm-OtpInput')).typeText('000000');
    // await element(by.id('Login-Login-OtpForm-NextButton')).tap();
    await element(by.text('Upload a photo')).tap();
    await waitFor(element(by.text('Continue'))).toBeFocused();
    await element(by.text('Continue')).tap();
    await element(by.id('Onboarding-ProfileForm-NameTextFeild')).typeText(
      'Mayush \n'
    );
    // await element(by.id('Onboarding-ProfileForm-AgeField-DatePicker')).scroll(200, 'down', 1);

    for (let i = 2; i < 20; i = i + 2) {
      await element(by.text(`${2023 - i}`))
        .atIndex(0)
        .tap();
    }
    // await element(by.id('Onboarding-ProfileForm-AgeField-DatePicker')).adjustSliderToPosition(1);

    // await waitFor(element(by.text('2000')).atIndex(0))
    //   .toBeVisible()
    //   .whileElement(by.id('Onboarding-ProfileForm-AgeField-DatePicker'))
    //   .scroll(100, 'down', NaN, 0.8);
    // await element(by.id('Onboarding-ProfileForm-AgeField-DOBField')).atIndex(2).replaceText('23');

    await element(by.id('Onboarding-ProfileForm-Form-ForwardButton')).tap();
    await element(by.text('Male')).tap();
    await element(by.id('Onboarding-ProfileForm-Form-ForwardButton')).tap();
    await element(by.text('He/Him')).tap();
    await element(by.id('Onboarding-ProfileForm-Form-ForwardButton')).tap();
    await element(by.text('Skip for now')).tap();
    await element(by.text('Women')).tap();
    await element(by.text('Take me Schmoozing')).tap();
    await waitFor(
      element(by.id('Onboarding-ProfileForm-Form-MemeVibeSkipButton'))
    )
      .toBeVisible()
      .withTimeout(3000);
    await element(
      by.id('Onboarding-ProfileForm-Form-MemeVibeSkipButton')
    ).tap();
    await element(by.text('Start Schmoozing')).tap();
    await element(by.text('Allow Location')).tap();
    await element(by.text('Allow While Using App')).tap();
  });
});
