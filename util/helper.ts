import crypto from 'crypto';

export const createRandomBytes = (): Promise<string> =>
  new Promise((res, rej) => {
    crypto.randomBytes(30, (err, buff) => {
      if (err) rej(err);
      const token = buff.toString('hex');
      res(token);
    });
  });
