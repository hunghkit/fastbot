import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import {WebView} from 'react-native-webview';
import {COLORS} from '../../constants/theme';
import {scaleH, scaleW} from '../../utils/dimensions';
import Text from '../Text/Text';

export interface TradingViewWebViewProps {
  symbol: string;
  height?: number;
  timeframe?: string;
  theme?: 'light' | 'dark';
  onError?: (error: string) => void;
  onLoad?: () => void;
}

const TradingViewWebView: React.FC<TradingViewWebViewProps> = ({
  symbol,
  height = 400,
  timeframe = '1h',
  theme = 'dark',
  onError,
  onLoad,
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const webViewRef = useRef<WebView>(null);

  // TradingView Charting Library HTML template
  const generateTradingViewHTML = () => {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TradingView Chart</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            background-color: ${theme === 'dark' ? '#1a1a1a' : '#ffffff'};
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        #tradingview_chart {
            width: 100%;
            height: 100%;
        }
        .error-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
            color: ${theme === 'dark' ? '#ffffff' : '#000000'};
            text-align: center;
            padding: 20px;
        }
        .error-title {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 10px;
        }
        .error-message {
            font-size: 14px;
            opacity: 0.7;
            margin-bottom: 20px;
        }
        .retry-button {
            background-color: #00C2A8;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
        }
        .retry-button:hover {
            background-color: #00A896;
        }
    </style>
</head>
<body>
    <div id="tradingview_chart"></div>

    <script>
        // TradingView Charting Library configuration
        const widgetConfig = {
            symbol: '${symbol}',
            interval: '${timeframe}',
            container_id: 'tradingview_chart',
            datafeed: {
                onReady: function(callback) {
                    console.log('Datafeed ready');
                    callback({
                        exchanges: [
                            {
                                value: 'BINANCE',
                                name: 'Binance',
                                desc: 'Binance Exchange'
                            }
                        ],
                        symbols_types: [
                            {
                                name: 'crypto',
                                value: 'crypto'
                            }
                        ],
                        supported_resolutions: ['1', '5', '15', '30', '60', '240', '1D', '1W', '1M'],
                        supports_marks: false,
                        supports_timescale_marks: false,
                        supports_time: true
                    });
                },
                searchSymbols: function(userInput, exchange, symbolType, onResultReadyCallback) {
                    console.log('Search symbols:', userInput);
                    onResultReadyCallback([]);
                },
                resolveSymbol: function(symbolName, onSymbolResolvedCallback, onResolveErrorCallback) {
                    console.log('Resolve symbol:', symbolName);

                    const symbolInfo = {
                        ticker: symbolName,
                        name: symbolName,
                        description: symbolName,
                        type: 'crypto',
                        session: '24x7',
                        timezone: 'Etc/UTC',
                        exchange: 'BINANCE',
                        minmov: 1,
                        pricescale: 100,
                        has_intraday: true,
                        has_weekly_and_monthly: true,
                        supported_resolutions: ['1', '5', '15', '30', '60', '240', '1D', '1W', '1M'],
                        volume_precision: 8,
                        data_status: 'streaming'
                    };

                    onSymbolResolvedCallback(symbolInfo);
                },
                getBars: function(symbolInfo, resolution, from, to, onHistoryCallback, onErrorCallback, firstDataRequest) {
                    console.log('Get bars:', symbolInfo.ticker, resolution, from, to);

                    // Generate mock data for demonstration
                    const bars = [];
                    const interval = resolution === '1' ? 60000 :
                                   resolution === '5' ? 300000 :
                                   resolution === '15' ? 900000 :
                                   resolution === '60' ? 3600000 :
                                   resolution === '240' ? 14400000 :
                                   resolution === '1D' ? 86400000 : 3600000;

                    const basePrice = 50000; // Mock base price
                    let currentPrice = basePrice;

                    for (let time = from * 1000; time <= to * 1000; time += interval) {
                        const volatility = Math.sin((time / 1000000) * Math.PI * 4) * 0.02;
                        const trend = ((time - from * 1000) / (to * 1000 - from * 1000)) * 0.01;
                        const random = (Math.random() - 0.5) * 0.01;

                        const open = currentPrice;
                        const change = basePrice * (volatility + trend + random);
                        const close = open + change;
                        const high = Math.max(open, close) * (1 + Math.random() * 0.005);
                        const low = Math.min(open, close) * (1 - Math.random() * 0.005);
                        const volume = Math.random() * 1000000 + 500000;

                        bars.push({
                            time: time,
                            open: open,
                            high: high,
                            low: low,
                            close: close,
                            volume: volume
                        });

                        currentPrice = close;
                    }

                    onHistoryCallback(bars, {noData: false});
                },
                subscribeBars: function(symbolInfo, resolution, onRealtimeCallback, subscribeUID, onResetCacheNeededCallback) {
                    console.log('Subscribe bars:', symbolInfo.ticker);
                    // Real-time data subscription would go here
                },
                unsubscribeBars: function(subscribeUID) {
                    console.log('Unsubscribe bars:', subscribeUID);
                }
            },
            library_path: '/charting_library/',
            locale: 'en',
            disabled_features: [
                'use_localstorage_for_settings',
                'volume_force_overlay',
                'create_volume_indicator_by_default',
                'header_compare',
                'header_symbol_search',
                'header_screenshot',
                'header_widget',
                'header_saveload',
                'header_settings',
                'header_chart_type',
                'header_resolutions',
                'header_indicators',
                'header_fullscreen_button',
                'header_undo_redo',
                'header_screenshot',
                'header_widget_dom_node'
            ],
            enabled_features: [
                'side_toolbar_in_fullscreen_mode',
                'header_in_fullscreen_mode'
            ],
            charts_storage_url: 'https://saveload.tradingview.com',
            charts_storage_api_version: '1.1',
            client_id: 'tradingview.com',
            user_id: 'public_user_id',
            fullscreen: false,
            autosize: true,
            studies_overrides: {},
            theme: '${theme}',
            custom_css_url: 'https://tradingview.com/tv.css'
        };

        // Error handling
        function showError(message) {
            document.body.innerHTML = \`
                <div class="error-container">
                    <div class="error-title">TradingView Chart Error</div>
                    <div class="error-message">\${message}</div>
                    <button class="retry-button" onclick="location.reload()">Retry</button>
                </div>
            \`;
        }

        // Initialize TradingView Widget
        try {
            if (typeof TradingView !== 'undefined') {
                new TradingView.widget(widgetConfig);
            } else {
                showError('TradingView Charting Library not loaded. Please check your license and setup.');
            }
        } catch (error) {
            console.error('TradingView initialization error:', error);
            showError('Failed to initialize TradingView chart: ' + error.message);
        }

        // Notify React Native when chart is loaded
        window.addEventListener('load', function() {
            if (window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                    type: 'chart_loaded',
                    symbol: '${symbol}'
                }));
            }
        });

        // Handle errors
        window.addEventListener('error', function(event) {
            console.error('Chart error:', event.error);
            if (window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                    type: 'chart_error',
                    error: event.error.message
                }));
            }
        });
    </script>
</body>
</html>
    `;
  };

  const handleWebViewMessage = (event: any) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);

      switch (message.type) {
        case 'chart_loaded':
          setLoading(false);
          setError(null);
          onLoad?.();
          break;
        case 'chart_error':
          setError(message.error);
          setLoading(false);
          onError?.(message.error);
          break;
      }
    } catch (error) {
      console.error('Error parsing WebView message:', error);
    }
  };

  const handleWebViewError = (syntheticEvent: any) => {
    const {nativeEvent} = syntheticEvent;
    const errorMessage = 'Failed to load TradingView chart';
    setError(errorMessage);
    setLoading(false);
    onError?.(errorMessage);
  };

  const handleWebViewLoad = () => {
    setLoading(false);
    setError(null);
  };

  if (error) {
    return (
      <View style={[styles.container, {height}]}>
        <View style={styles.errorContainer}>
          <Text font="bold" size={16} color="white" center>
            TradingView Chart Error
          </Text>
          <Text
            font="medium"
            size={14}
            color={COLORS.textDescription}
            center
            marginTop={8 * scaleH}>
            {error}
          </Text>
          <Text
            font="regular"
            size={12}
            color={COLORS.textDescription}
            center
            marginTop={16 * scaleH}>
            TradingView Charting Library requires a valid license. Please check
            your setup or use the custom chart implementation.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, {height}]}>
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.buttonColor} />
          <Text
            color={COLORS.textDescription}
            size={14}
            font="medium"
            marginTop={8 * scaleH}>
            Loading TradingView Chart...
          </Text>
        </View>
      )}

      <WebView
        ref={webViewRef}
        source={{html: generateTradingViewHTML()}}
        style={styles.webview}
        onMessage={handleWebViewMessage}
        onError={handleWebViewError}
        onLoad={handleWebViewLoad}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={false}
        mixedContentMode="compatibility"
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        onShouldStartLoadWithRequest={() => true}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.darkerColor,
    borderRadius: 12 * scaleH,
    marginHorizontal: 16 * scaleW,
    marginVertical: 8 * scaleH,
    overflow: 'hidden',
  },
  webview: {
    flex: 1,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.darkerColor,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20 * scaleW,
    paddingVertical: 20 * scaleH,
  },
});

export default TradingViewWebView;
