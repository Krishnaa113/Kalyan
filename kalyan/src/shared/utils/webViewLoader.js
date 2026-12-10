import { NativeModules } from 'react-native';

let WebViewComponent = null;
let checked = false;

/**
 * Lazy-load WebView only when the native module is linked.
 * Top-level `import from 'react-native-webview'` crashes if the app wasn't rebuilt.
 */
export const getWebView = () => {
  if (WebViewComponent) {
    return WebViewComponent;
  }

  if (checked) {
    return null;
  }

  checked = true;

  if (!NativeModules.RNCWebViewModule) {
    console.warn('[WebView] RNCWebViewModule not found — rebuild the Android/iOS app after installing react-native-webview');
    return null;
  }

  try {
    WebViewComponent = require('react-native-webview').WebView;
    return WebViewComponent;
  } catch (error) {
    console.warn('[WebView] Failed to load react-native-webview:', error?.message);
    return null;
  }
};

export const isWebViewAvailable = () => !!getWebView();
