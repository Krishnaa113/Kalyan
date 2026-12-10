import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';

import PrimaryButton from '../../../shared/components/button/PrimaryButton';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import MainView from '../../../shared/components/layout/MainView';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { useToast } from '../../../shared/context/ToastContext';
import { postApi } from '../../../shared/services/api';
import upiService from '../../../shared/services/upi/upiService';
import { getWebView } from '../../../shared/utils/webViewLoader';

const WebView = getWebView();

const LOAD_TIMEOUT_MS = 20000;

const TRUSTOPE_INJECTED_JS = `
(function () {
  if (window.__kalyanTrustopeInjected) return true;
  window.__kalyanTrustopeInjected = true;

  function post(data) {
    if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
      window.ReactNativeWebView.postMessage(JSON.stringify(data));
    }
  }

  function decodeUpi(value) {
    if (!value) return null;
    try {
      var decoded = decodeURIComponent(value);
      if (/^upi:\\/\\/pay\\?/i.test(decoded)) return decoded;
    } catch (e) {}
    if (/^upi:\\/\\/pay\\?/i.test(value)) return value;
    return null;
  }

  function extractUpiFromPage() {
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var src = imgs[i].src || imgs[i].getAttribute('src') || '';
      var match = src.match(/[?&]data=([^&]+)/i);
      if (match && match[1]) {
        var upi = decodeUpi(match[1]);
        if (upi) return upi;
      }
    }

    var links = document.querySelectorAll('a[href*="upi://"]');
    for (var j = 0; j < links.length; j++) {
      var href = links[j].href || links[j].getAttribute('href') || '';
      var upiLink = decodeUpi(href);
      if (upiLink) return upiLink;
    }

    var html = document.documentElement ? document.documentElement.innerHTML : '';
    var upiMatch = html.match(/upi:\\/\\/pay\\?[^"'\\s<>]+/i);
    if (upiMatch && upiMatch[0]) return upiMatch[0];

    return null;
  }

  function detectApp(el) {
    if (!el) return null;
    var text = ((el.innerText || el.textContent || '') + ' ' + (el.getAttribute('alt') || '') + ' ' + (el.getAttribute('aria-label') || '')).toLowerCase();
    if (/google\\s*pay|gpay/.test(text)) return 'gpay';
    if (/paytm/.test(text)) return 'paytm';
    return null;
  }

  function findAppFromTarget(target) {
    var node = target;
    var depth = 0;
    while (node && depth < 10) {
      var app = detectApp(node);
      if (app) return app;
      node = node.parentElement;
      depth += 1;
    }
    return null;
  }

  function reportUpi() {
    var upi = extractUpiFromPage();
    if (upi) {
      post({ type: 'UPI_STRING_FOUND', upi: upi });
    }
  }

  document.addEventListener('click', function (event) {
    var app = findAppFromTarget(event.target);
    if (!app) return;
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === 'function') {
      event.stopImmediatePropagation();
    }
    post({ type: 'UPI_APP_SELECTED', app: app });
  }, true);

  reportUpi();
  if (document.body) {
    new MutationObserver(reportUpi).observe(document.body, { childList: true, subtree: true, attributes: true });
  }
})();
true;
`;

const TrustopeCheckoutScreen = ({ navigation, route }) => {
  const { paymentUrl, orderId, depositRequestId } = route.params || {};
  const { user } = useSelector((state) => state.profile);
  const { showToast } = useToast();

  const [upiString, setUpiString] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const upiStringRef = useRef(null);
  const webViewRef = useRef(null);
  const verifyingRef = useRef(false);
  const appState = useRef(AppState.currentState);
  const loadTimeoutRef = useRef(null);

  const clearLoadTimeout = useCallback(() => {
    if (loadTimeoutRef.current) {
      clearTimeout(loadTimeoutRef.current);
      loadTimeoutRef.current = null;
    }
  }, []);

  const handleLoadFinished = useCallback(() => {
    clearLoadTimeout();
    setLoading(false);
    webViewRef.current?.injectJavaScript(TRUSTOPE_INJECTED_JS);
  }, [clearLoadTimeout]);

  useEffect(() => {
    loadTimeoutRef.current = setTimeout(() => {
      setLoading(false);
      setLoadError('Payment page is taking too long to load.');
    }, LOAD_TIMEOUT_MS);

    return clearLoadTimeout;
  }, [clearLoadTimeout, paymentUrl]);

  const verifyPayment = useCallback(async () => {
    const userId = user?._id || user?.id;
    if (!orderId || !userId || verifyingRef.current) return;

    verifyingRef.current = true;
    setVerifying(true);
    try {
      const verifyResponse = await postApi(
        `/wallet/payment/verify/${userId}`,
        { orderId, depositRequestId },
      );

      if (verifyResponse.data?.success) {
        showToast('success', verifyResponse.data.message);
        navigation.navigate('PaymentSuccess');
      } else {
        showToast('error', verifyResponse.data?.message || 'Payment not completed yet');
      }
    } catch (error) {
      const message = typeof error === 'string' ? error : (error?.message || 'Failed to verify payment');
      showToast('error', message);
    } finally {
      verifyingRef.current = false;
      setVerifying(false);
    }
  }, [depositRequestId, navigation, orderId, showToast, user?._id, user?.id]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        verifyPayment();
      }
      appState.current = nextAppState;
    });

    return () => subscription?.remove();
  }, [verifyPayment]);

  const handleWebViewMessage = useCallback(async (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);

      if (data.type === 'UPI_STRING_FOUND' && data.upi) {
        upiStringRef.current = data.upi;
        setUpiString(data.upi);
        return;
      }

      if (data.type === 'UPI_APP_SELECTED' && data.app) {
        const upi = upiStringRef.current || upiString;
        if (!upi) {
          showToast('error', 'UPI details not loaded yet. Please wait for the QR code.');
          return;
        }
        await upiService.openUPIPayment(upi, data.app);
      }
    } catch (error) {
      console.log('[TrustopeCheckout] WebView message error:', error);
    }
  }, [showToast, upiString]);

  const handleShouldStartLoadWithRequest = useCallback((request) => {
    const url = request?.url || '';
    if (/^upi:\/\//i.test(url)) {
      return false;
    }
    return true;
  }, []);

  const openInBrowser = useCallback(async () => {
    if (!paymentUrl) return;
    try {
      await Linking.openURL(paymentUrl);
    } catch {
      showToast('error', 'Could not open payment page in browser');
    }
  }, [paymentUrl, showToast]);

  if (!paymentUrl) {
    return (
      <MainView topSafe backgroundColor={COLORS.WHITE}>
        <CustomHeader title="Payment" />
        <View style={styles.centered}>
          <Text style={styles.errorText}>Payment URL is missing.</Text>
        </View>
      </MainView>
    );
  }

  if (!WebView) {
    return (
      <MainView topSafe backgroundColor={COLORS.WHITE}>
        <CustomHeader title="Complete Payment" />
        <View style={styles.content}>
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>
              In-app payment view is not available yet. Rebuild the app once, then GPay/Paytm will open directly from the payment page.
            </Text>
            <TouchableOpacity style={styles.retryButton} onPress={openInBrowser}>
              <Text style={styles.retryButtonText}>Open Payment Page</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.footer}>
            <PrimaryButton
              title="Verify Payment"
              onPress={verifyPayment}
              loading={verifying}
            />
          </View>
        </View>
      </MainView>
    );
  }

  return (
    <MainView topSafe backgroundColor={COLORS.WHITE}>
      <CustomHeader title="Complete Payment" />

      <View style={styles.content}>
        <View style={styles.webViewContainer}>
          {loading ? (
            <View style={styles.loader}>
              <ActivityIndicator size="large" color={COLORS.PRIMARY} />
              <Text style={styles.loaderText}>Loading payment page...</Text>
            </View>
          ) : null}

          {loadError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{loadError}</Text>
              <TouchableOpacity style={styles.retryButton} onPress={openInBrowser}>
                <Text style={styles.retryButtonText}>Open in Browser</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.retryOutlineButton}
                onPress={() => {
                  setLoadError(null);
                  setLoading(true);
                  webViewRef.current?.reload();
                }}
              >
                <Text style={styles.retryOutlineText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <WebView
              ref={webViewRef}
              source={{ uri: paymentUrl }}
              onMessage={handleWebViewMessage}
              onLoadEnd={handleLoadFinished}
              onLoad={handleLoadFinished}
              onError={(event) => {
                clearLoadTimeout();
                setLoading(false);
                setLoadError(event.nativeEvent.description || 'Failed to load payment page');
              }}
              onHttpError={(event) => {
                if (event.nativeEvent.statusCode >= 400) {
                  clearLoadTimeout();
                  setLoading(false);
                  setLoadError(`Payment page error (${event.nativeEvent.statusCode})`);
                }
              }}
              onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
              onNavigationStateChange={(navState) => {
                if (/^upi:\/\//i.test(navState.url || '')) {
                  webViewRef.current?.stopLoading();
                }
              }}
              setSupportMultipleWindows={false}
              javaScriptEnabled
              domStorageEnabled
              thirdPartyCookiesEnabled
              sharedCookiesEnabled
              cacheEnabled
              mixedContentMode="always"
              androidLayerType="hardware"
              originWhitelist={['*']}
              allowsInlineMediaPlayback
              mediaPlaybackRequiresUserAction={false}
              style={styles.webView}
              containerStyle={styles.webViewContainer}
              renderError={(errorDomain, errorCode, errorDesc) => (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{errorDesc || 'Could not load payment page'}</Text>
                  <TouchableOpacity style={styles.retryButton} onPress={openInBrowser}>
                    <Text style={styles.retryButtonText}>Open in Browser</Text>
                  </TouchableOpacity>
                </View>
              )}
            />
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.hintText}>
            Tap Google Pay or Paytm on the page — the app will open your UPI app directly.
          </Text>
          <PrimaryButton
            title="Verify Payment"
            onPress={verifyPayment}
            loading={verifying}
          />
        </View>
      </View>
    </MainView>
  );
};

export default TrustopeCheckoutScreen;

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  webViewContainer: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
    overflow: 'hidden',
  },
  webView: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
    opacity: 0.99,
  },
  loader: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.WHITE,
    zIndex: 2,
  },
  loaderText: {
    marginTop: RF(12),
    fontFamily: FONTS.MEDIUM,
    fontSize: RF(14),
    color: COLORS.TEXT_SECONDARY,
  },
  footer: {
    paddingHorizontal: RF(20),
    paddingTop: RF(12),
    paddingBottom: Platform.OS === 'ios' ? RF(24) : RF(16),
    backgroundColor: COLORS.WHITE,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.BORDER,
  },
  hintText: {
    fontFamily: FONTS.MEDIUM,
    fontSize: RF(13),
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    marginBottom: RF(12),
    lineHeight: RF(18),
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: RF(20),
  },
  errorBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: RF(24),
    backgroundColor: COLORS.WHITE,
  },
  errorText: {
    fontFamily: FONTS.MEDIUM,
    fontSize: RF(15),
    color: COLORS.RED,
    textAlign: 'center',
    marginBottom: RF(16),
  },
  retryButton: {
    backgroundColor: COLORS.PRIMARY,
    paddingHorizontal: RF(24),
    paddingVertical: RF(12),
    borderRadius: RF(24),
    marginBottom: RF(10),
  },
  retryButtonText: {
    color: COLORS.WHITE,
    fontFamily: FONTS.MEDIUM,
    fontSize: RF(14),
  },
  retryOutlineButton: {
    paddingHorizontal: RF(24),
    paddingVertical: RF(12),
  },
  retryOutlineText: {
    color: COLORS.PRIMARY,
    fontFamily: FONTS.MEDIUM,
    fontSize: RF(14),
  },
});
