export const REPOSITORY_TOKENS = {
  USER_REPOSITORY: Symbol('USER_REPOSITORY'),
  WALLET_REPOSITORY: Symbol('WALLET_REPOSITORY'),
} as const;

export type RepositoryTokens =
  (typeof REPOSITORY_TOKENS)[keyof typeof REPOSITORY_TOKENS];
