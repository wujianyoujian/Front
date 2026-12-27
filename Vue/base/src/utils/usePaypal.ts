import { loadScript } from '@paypal/paypal-js';

let paypalPromise = null

export async function usePaypal(rest?: any) {
  if (!paypalPromise) {
    paypalPromise = await loadScript({
    // sdkBaseUrl: 'https://www.sandbox.paypal.com/sdk/js',
    clientId: 'BAArX635_WHJZNssS-xOS_woHzc2IF2NbH89dVawd3VQz-AFOUhKUPj9BLSRShi1XDJ5iy1fVQzx2YSFnQ',
    currency: 'USD',
    ...rest
   })
  }
  return paypalPromise   // 每次都返回同一个 promise
}