export interface Credentials {
  username: string;
  password: string;
}

/** Demo-site login credentials (the-internet.herokuapp.com). */
export const validUser: Credentials = {
  username: 'tomsmith',
  password: 'SuperSecretPassword!',
};

/** HTTP Basic / Digest auth credentials for the demo site. */
export const httpAuth: Credentials = {
  username: 'admin',
  password: 'admin',
};

/** Wrong password variant used by negative HTTP auth specs. */
export const httpAuthWrong: Credentials = {
  username: 'admin',
  password: 'wrong',
};

/** Wrong username variant used by negative HTTP auth specs. */
export const httpAuthWrongUsername: Credentials = {
  username: 'wrong',
  password: 'admin',
};
