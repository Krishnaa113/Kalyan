import { Alert, Linking } from 'react-native';
import uuid from 'react-native-uuid';

import { ENV } from '../../config/env';

const extractUpiQuery = (upiUrl) => {
  if (!upiUrl || typeof upiUrl !== 'string') {
    return '';
  }

  const trimmed = upiUrl.trim();

  try {
    const decoded = decodeURIComponent(trimmed);
    const upiMatch = decoded.match(/upi:\/\/pay\?(.+)/i);
    if (upiMatch?.[1]) {
      return upiMatch[1];
    }
  } catch {
    // fall through
  }

  const dataMatch = trimmed.match(/[?&]data=(upi[^&]+)/i);
  if (dataMatch?.[1]) {
    try {
      const decodedData = decodeURIComponent(dataMatch[1]);
      const upiMatch = decodedData.match(/upi:\/\/pay\?(.+)/i);
      if (upiMatch?.[1]) {
        return upiMatch[1];
      }
    } catch {
      // fall through
    }
  }

  if (trimmed.includes('pa=')) {
    const queryMatch = trimmed.match(/upi:\/\/pay\?(.+)/i);
    return queryMatch?.[1] || trimmed.replace(/^upi:\/\/pay\?/i, '');
  }

  return '';
};

const buildAppDeepLinks = (upiUrl, app) => {
  const query = extractUpiQuery(upiUrl);
  if (!query) {
    return null;
  }

  const upiPayUrl = `upi://pay?${query}`;

  if (app === 'paytm') {
    return [
      `paytmmp://upi/pay?${query}`,
      `paytmmp://pay?${query}`,
      `paytm://upi/pay?${query}`,
      upiPayUrl,
    ];
  }

  if (app === 'gpay') {
    return [
      `gpay://upi/pay?${query}`,
      `tez://upi/pay?${query}`,
      upiPayUrl,
    ];
  }

  return [upiPayUrl];
};

const buildUPIUrl = (amount, selectedApp, appName = ENV.APP_NAME) => {
  const txnRef = uuid.v4().replace(/-/g, '').substring(0, 16);

  const baseParams = {
    pa: '0793533a0272143.bqr@kotak',
    pn: appName,
    am: amount.toString(),
    cu: 'INR',
    tn: 'Add Points',
    tr: txnRef,
  };

  const query = Object.entries(baseParams)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');

  const upiPayUrl = `upi://pay?${query}`;

  const paytmFallbacks = [
    `paytmmp://upi/pay?${query}`,
    `paytmmp://pay?${query}`,
    `paytm://upi/pay?${query}`,
    upiPayUrl,
  ];

  const gpayFallbacks = [
    `gpay://upi/pay?${query}`,
    `tez://upi/pay?${query}`,
    upiPayUrl,
  ];

  const schemes = {
    paytm: paytmFallbacks[0],
    gpay: gpayFallbacks[0],
    phonepe: `phonepe://pay?${query}`,
    other: upiPayUrl,
  };

  return {
    url: schemes[selectedApp] || schemes.other,
    txnRef,
    paytmFallbacks: selectedApp === 'paytm' ? paytmFallbacks : null,
    gpayFallbacks: selectedApp === 'gpay' ? gpayFallbacks : null,
  };
};

const tryOpenUrls = async (urls) => {
  for (const url of urls) {
    try {
      await Linking.openURL(url);
      return true;
    } catch (error) {
      console.log('[UPI] Failed to open URL:', url, error?.message);
    }
  }
  return false;
};

const openUPIPayment = async (upiUrl, app) => {
  const urls = buildAppDeepLinks(upiUrl, app);
  if (!urls?.length) {
    Alert.alert('Payment Error', 'Could not read UPI details from the payment page. Please scan the QR code manually.');
    return false;
  }

  const opened = await tryOpenUrls(urls);
  if (!opened) {
    Alert.alert(
      'UPI App Not Found',
      app === 'gpay'
        ? 'Could not open Google Pay. Please install it and try again.'
        : 'Could not open Paytm. Please install it and try again.',
    );
  }
  return opened;
};

const validateAmount = (amount) => amount >= 100 && amount <= 25000;

const validateUTR = (utr) => /^\d{12}$/.test(utr);

export default {
  buildUPIUrl,
  buildAppDeepLinks,
  extractUpiQuery,
  openUPIPayment,
  validateAmount,
  validateUTR,
};
