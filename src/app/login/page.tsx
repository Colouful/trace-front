import { NewLoginPage } from './newLoginPage';

export default function () {
  if (process.env.DISABLE_LOGIN || process.env.CLOUD_MODE) {
    return null;
  }

  return <NewLoginPage />;
}

