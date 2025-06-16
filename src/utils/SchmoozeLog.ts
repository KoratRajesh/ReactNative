enum LogLevel {
  Info = 'INFO ℹ️',
  Warning = 'WARNING ⚠️',
  Error = 'ERROR ❌',
  Debug = 'DEBUG 👾',
}

interface Context {
  file: string;
  function: string;
  line: number;
  description: string;
}

class SchmoozeLog {
  static info(
    str: string,
    shouldLogContext: boolean,
    file: string,
    func: string,
    line: number
  ) {
    const context: Context = {
      file,
      function: func,
      line,
      get description() {
        return `${this.file}:${this.line} ${this.function}`;
      },
    };

    SchmoozeLog.handleLog(LogLevel.Info, str, shouldLogContext, context);
  }

  static warning(
    str: string,
    shouldLogContext: boolean,
    file: string,
    func: string,
    line: number
  ) {
    const context: Context = {
      file,
      function: func,
      line,
      get description() {
        return `${this.file}:${this.line} ${this.function}`;
      },
    };

    SchmoozeLog.handleLog(LogLevel.Warning, str, shouldLogContext, context);
  }

  static error(
    str: string,
    shouldLogContext: boolean,
    file: string,
    func: string,
    line: number
  ) {
    const context: Context = {
      file,
      function: func,
      line,
      get description() {
        return `${this.file}:${this.line} ${this.function}`;
      },
    };

    SchmoozeLog.handleLog(LogLevel.Error, str, shouldLogContext, context);
  }

  static debug(
    str: string,
    shouldLogContext: boolean,
    file: string,
    func: string,
    line: number
  ) {
    const context: Context = {
      file,
      function: func,
      line,
      get description() {
        return `${this.file}:${this.line} ${this.function}`;
      },
    };

    SchmoozeLog.handleLog(LogLevel.Debug, str, shouldLogContext, context);
  }

  private static handleLog(
    level: LogLevel,
    str: string,
    shouldLogContext: boolean,
    context: Context
  ) {
    const logComponents = [`[${level}]`, str];

    let fullString = logComponents.join(' ');

    if (shouldLogContext) {
      fullString += ` => ${context.description}`;
    }

    if (level === LogLevel.Error) {
      // Handle error logging
    }

    console.log(fullString);
  }
}

const getCallerName = () => {
  const error = new Error();
  const stackLines = error.stack?.split('\n');
  if (stackLines && stackLines.length >= 4) {
    const callerLine = stackLines[3];
    const functionName = callerLine.match(/at\s+(.*)\s+\(/)?.[1];
    console.log('Function Caller Name:', functionName);
  }
};

export default SchmoozeLog;
export { getCallerName };
