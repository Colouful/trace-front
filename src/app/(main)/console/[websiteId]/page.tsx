import { TestConsolePage } from './TestConsolePage';

async function getEnabled() {
  return !!process.env.ENABLE_TEST_CONSOLE;
}


export default function () {

  const enabled = await getEnabled();

  if (!enabled) {
    return null;
  }

  return <TestConsolePage websiteId={websiteId} />;
}

