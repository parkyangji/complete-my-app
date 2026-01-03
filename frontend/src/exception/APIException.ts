export class APIException extends Error {
  cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = "APIException";
    this.cause = cause;
  }
}
