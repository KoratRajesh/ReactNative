import crashlytics from '@react-native-firebase/crashlytics';

type Service = null;

interface ErrorArgs {
  error: Error;
}

// TODO: Implement properly by integrating with third party service.
class Logger {
  private static instance: Logger;
  private static service: Service;

  /**
   * The Singleton's constructor should always be private to prevent direct
   * construction calls with the `new` operator.
   */
  private constructor(loggerService: Service) {
    Logger.service = loggerService;
  }

  /**
   * The static method that controls the access to the singleton instance.
   *
   * This implementation let you subclass the Singleton class while keeping
   * just one instance of each subclass around.
   */
  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger(null);
    }

    return Logger.instance;
  }

  public error({ error }: ErrorArgs) {
    fetch('https://ngrok.schmooze.tech/error', {
      method: 'POST',
      body: JSON.stringify({
        message: error.message,
        cause: error.cause?.toString(),
        stack: error.stack,
      }),
      headers: { 'Content-Type': 'application/json' },
    });
  }

  public static error(args: ErrorArgs) {
    crashlytics().recordError(args.error);
    Logger.getInstance().error(args);
  }

  public log(data: unknown) {
    fetch('https://ngrok.schmooze.tech/log', {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { 'Content-Type': 'application/json' },
    });
  }

  public static log(data: unknown) {
    Logger.getInstance().log(data);
  }
}

export default Logger;
