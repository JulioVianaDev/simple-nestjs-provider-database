export class AppError extends Error {
  constructor(message: string, name?: string) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = name ?? 'AppError';
  }
}
