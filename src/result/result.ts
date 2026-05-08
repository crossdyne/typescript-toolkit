import { AppError } from './error.js';

export type ErrorList = readonly AppError[];

export class Unit {
  private static readonly _instance = new Unit();
  private constructor() {}
  static get Instance(): Unit { return Unit._instance; }
  toString(): string { return 'Unit'; }
}

export class Result<T = void> {
  public readonly isSuccess: boolean;
  public readonly isFailure: boolean;
  public readonly errors: ErrorList;
  private readonly _value?: T;

  private constructor(value: T | undefined, isSuccess: boolean, errors: Iterable<AppError>) {
    const errorsArray = Object.freeze(Array.from(errors));

    if (errorsArray.includes(null as any)) {
      throw new Error('Cannot create result with null errors');
    }

    if (isSuccess && errorsArray.length > 0) {
      throw new Error('Cannot create successful result with errors');
    }

    if (!isSuccess && errorsArray.length === 0) {
      throw new Error('Cannot create failed result without errors');
    }

    this.isSuccess = isSuccess;
    this.isFailure = !isSuccess;
    this.errors = errorsArray;
    this._value = value;
  }

  get value(): T {
    if (!this.isSuccess) {
      throw new Error('Cannot get value from failed result');
    }
    return this._value!;
  }

  tryGetValue(): { ok: true; value: T } | { ok: false; value: undefined } {
    return this.isSuccess 
      ? { ok: true, value: this._value! } 
      : { ok: false, value: undefined };
  }

  // === Factory methods ===

  static success(): Result<Unit>;
  static success<T>(value: T): Result<T>;
  static success<T>(value?: T): Result<T> {
    return new Result(value as T, true, []);
  }

  static failure<T = void>(error: AppError): Result<T>;
  static failure<T = void>(errors: readonly AppError[]): Result<T>;
  static failure<T = void>(arg: AppError | readonly AppError[]): Result<T> {
    const errors = Array.isArray(arg) ? arg : [arg];
    return new Result<T>(undefined, false, errors);
  }

  // === Combine ===
  static combine(results: Result<any>[]): Result<Unit> {
    const failures = results.filter(r => r.isFailure).flatMap(r => r.errors);
    return failures.length > 0 
      ? Result.failure(failures) 
      : Result.success(Unit.Instance);
  }

  static combineValues<T>(results: Result<T>[]): Result<T[]> {
    const failures = results.filter(r => r.isFailure).flatMap(r => r.errors);
    if (failures.length > 0) {
      return Result.failure(failures);
    }
    const values = results.map(r => r.value);
    return Result.success(values);
  }

  // === Functional combinators ===
  map<U>(projector: (value: T) => U): Result<U> {
    return this.isSuccess 
      ? Result.success(projector(this.value)) 
      : Result.failure(this.errors);
  }

  async mapAsync<U>(projector: (value: T) => Promise<U>): Promise<Result<U>> {
    return this.isSuccess 
      ? Result.success(await projector(this.value)) 
      : Result.failure(this.errors);
  }

  bind<U>(binder: (value: T) => Result<U>): Result<U> {
    return this.isSuccess ? binder(this.value) : Result.failure(this.errors);
  }

  async bindAsync<U>(binder: (value: T) => Promise<Result<U>>): Promise<Result<U>> {
    return this.isSuccess ? await binder(this.value) : Result.failure(this.errors);
  }

  match<TResult>(
    onSuccess: (value: T) => TResult,
    onFailure: (errors: ErrorList) => TResult
  ): TResult {
    return this.isSuccess ? onSuccess(this.value) : onFailure(this.errors);
  }

  switch(
    onSuccess: (value: T) => void,
    onFailure: (errors: ErrorList) => void
  ): void {
    this.isSuccess ? onSuccess(this.value) : onFailure(this.errors);
  }

  // === Formatting ===
  get stringMessageFull(): string {
    if (this.errors.length === 0)
       return 'No errors.';

    return 'Errors:\n' + this.errors.map(
      (e, i) => `${i + 1}) Code: ${e.code.toString()}. Reason: ${e.message}`
    ).join('\n');
  }

    get stringMessage(): string {
    if (this.errors.length === 0) 
      return 'No errors.';

    return this.errors.map(code => `${code.message}`).join('\n');
  }

  toString(): string {
    return this.isSuccess
      ? `Success(${this._value?.constructor.name || 'void'})`
      : `Failure(${this.errors.map(e => e.message).join(', ')})`;
  }
}

export type UnitResult = Result<Unit>;