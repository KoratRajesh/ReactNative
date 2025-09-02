import { ErrorCode } from 'react-native-iap';

export const errorMessages: Record<ErrorCode, string> = {
  [ErrorCode.E_UNKNOWN]: 'Oops! Something went wrong. Please try again later.',
  [ErrorCode.E_USER_CANCELLED]: 'Payment cancelled. No charges were made.',
  [ErrorCode.E_USER_ERROR]:
    'There is a problem with your payment method. Please check your settings and try again.',
  [ErrorCode.E_ITEM_UNAVAILABLE]:
    'The item you requested is not available for purchase at this time.',
  [ErrorCode.E_REMOTE_ERROR]:
    'We are experiencing technical difficulties. Please try again later.',
  [ErrorCode.E_NETWORK_ERROR]:
    'There is a problem with your internet connection. Please check and try again.',
  [ErrorCode.E_SERVICE_ERROR]:
    'Oops! Something went wrong. Please try again later.',
  [ErrorCode.E_RECEIPT_FAILED]:
    'There was an issue verifying the payment. Please contact support.',
  [ErrorCode.E_RECEIPT_FINISHED_FAILED]:
    'There was an issue verifying the payment. Please contact support.',
  [ErrorCode.E_NOT_PREPARED]:
    'Oops! Something went wrong. Please try again later.',
  [ErrorCode.E_NOT_ENDED]:
    "Your transaction is currently being processed. We'll notify you about the status soon",
  [ErrorCode.E_ALREADY_OWNED]:
    'You have an existing purchase in progress or already have an active subscription. Please contact support.',
  [ErrorCode.E_DEVELOPER_ERROR]:
    'Oops! Something went wrong. Please try again later.',
  [ErrorCode.E_BILLING_RESPONSE_JSON_PARSE_ERROR]:
    'There was a problem processing your payment. Please try again later.',
  [ErrorCode.E_DEFERRED_PAYMENT]:
    "Your transaction is currently being processed. We'll notify you about the status soon",
  [ErrorCode.E_INTERRUPTED]: 'Payment interrupted. No charges were made.',
  [ErrorCode.E_IAP_NOT_AVAILABLE]:
    'In-app purchases are not available on your device.',
};


export const LOTTIE_URI = "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/lotties/genie-lottie.json"
export const LONG_PRESS_LOTTIE_URI = 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/lotties/long-press-chat-intro.json'
export const AI_THINKING_LOTTIE = "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/lotties/ai-thinking.json"
export const SHOW_COPILOT_VIEW_KEY = 'SHOW_COPILOT_VIEW_KEY'
export const SHOW_LANGUAGE_SELECTION_KEY = 'SHOW_LANGUAGE_SELECTION_KEY'
export const RETRY_SUGESSTION_KEY = 'RETRY_SUGESSTION_KEY'
export const SUGESSTION_KEY = 'NORMAL_SUGESSTION_KEY'
export const USER_CAME_COUNT = 'USER_CAME_COUNT'
