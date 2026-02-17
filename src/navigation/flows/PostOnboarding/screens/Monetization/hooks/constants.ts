import { ErrorCode } from 'react-native-iap';

export const errorMessages: Partial<Record<ErrorCode, string>> = {
  [ErrorCode.Unknown]: 'Oops! Something went wrong. Please try again later.',
  [ErrorCode.UserCancelled]: 'Payment cancelled. No charges were made.',
  [ErrorCode.UserError]:
    'There is a problem with your payment method. Please check your settings and try again.',
  [ErrorCode.ItemUnavailable]:
    'The item you requested is not available for purchase at this time.',
  [ErrorCode.RemoteError]:
    'We are experiencing technical difficulties. Please try again later.',
  [ErrorCode.NetworkError]:
    'There is a problem with your internet connection. Please check and try again.',
  [ErrorCode.ServiceError]:
    'Oops! Something went wrong. Please try again later.',
  [ErrorCode.ReceiptFailed]:
    'There was an issue verifying the payment. Please contact support.',
  [ErrorCode.ReceiptFinishedFailed]:
    'There was an issue verifying the payment. Please contact support.',
  [ErrorCode.NotPrepared]:
    'Oops! Something went wrong. Please try again later.',
  [ErrorCode.NotEnded]:
    "Your transaction is currently being processed. We'll notify you about the status soon",
  [ErrorCode.AlreadyOwned]:
    'You have an existing purchase in progress or already have an active subscription. Please contact support.',
  [ErrorCode.DeveloperError]:
    'Oops! Something went wrong. Please try again later.',
  [ErrorCode.BillingResponseJsonParseError]:
    'There was a problem processing your payment. Please try again later.',
  [ErrorCode.DeferredPayment]:
    "Your transaction is currently being processed. We'll notify you about the status soon",
  [ErrorCode.Interrupted]: 'Payment interrupted. No charges were made.',
  [ErrorCode.IapNotAvailable]:
    'In-app purchases are not available on your device.',
};
