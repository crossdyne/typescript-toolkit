import { ErrorCode } from './error-code.js';

export class AppError {
  constructor(
    public readonly code: ErrorCode,
    public readonly message: string
  ) {}

  toJSON(): { code: { name: string; code: number }; message: string } {
    return {
      code: this.code.toJSON(),
      message: this.message
    };
  }

  static fromJSON(json: { code: { name: string; code: number }; message: string }): AppError {
    return new AppError(
      ErrorCode.fromJSON(json.code),
      json.message
    );
  }
}