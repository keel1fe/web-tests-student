export const CREATE_AD_PATH = '/api/v1/advertisement';

export function isCreateAdRequest(response) {
  return response.request().method() === 'POST' && new URL(response.url()).pathname === CREATE_AD_PATH;
}

// Считает POST на создание объявления, которые браузер отправил за время теста.
export function trackCreateRequests(page) {
  const sent = [];
  const listener = (request) => {
    if (request.method() === 'POST' && new URL(request.url()).pathname === CREATE_AD_PATH) {
      sent.push(request.url());
    }
  };
  page.on('request', listener);
  return {
    count: () => sent.length,
    stop: () => page.off('request', listener),
  };
}