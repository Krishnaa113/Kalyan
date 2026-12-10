import { useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, RefreshControl, ScrollView, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useDispatch, useSelector } from 'react-redux';
import MainView from '../../../shared/components/layout/MainView';
import Loader from '../../../shared/components/layout/Loader';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { fetchHomeData, fetchMarkets } from '../../home/store/homeSlice';
import { companyData as fetchCompanyData } from '../../../store/slices/companySlice';
import { useToast } from '../../../shared/context/ToastContext';
import HomeHeader from '../components/HomeHeader';
import MarketCard from '../components/MarketCard';
import WelcomeModal from '../components/WelcomeModal';
import WhatsAppButton from '../components/WhatsAppButton';
import { Sparkles, Plus, ArrowDown, Play, MessageCircle, ClipboardList, TrendingUp, History, Megaphone } from 'lucide-react-native';
import { getApi } from '../../../shared/services/api';
import { openWhatsApp } from '../../../shared/utils/linkingUtils';
import { isMarketOpenNow } from '../../../shared/utils/dateUtils';

const HomeScreen = () => {
    const dispatch = useDispatch();
    const { wallet } = useSelector((state) => state.wallet);
    const { user } = useSelector((state) => state.profile);
    const { refreshing, homeMarkets, marketsLoading } = useSelector((state) => state.home);
    const { data: companyData } = useSelector(state => state.company);
    const { showToast } = useToast();

    const navigation = useNavigation();
    const [showModal, setShowModal] = useState(false);
    const [notices, setNotices] = useState([]);

    const sortedHomeMarkets = useMemo(() => {
        if (!homeMarkets?.length) return [];
        const now = new Date();
        return [...homeMarkets].sort((a, b) => {
            const isAClosed = !isMarketOpenNow(a, now);
            const isBClosed = !isMarketOpenNow(b, now);
            if (isAClosed === isBClosed) {
                return (a?.market_name || '').localeCompare(b?.market_name || '');
            }
            return isAClosed ? 1 : -1;
        });
    }, [homeMarkets]);

    async function fetchData(params = {}) {
        try {
            dispatch(fetchCompanyData());
            getApi('notices')
                .then((res) => {
                    if (res?.success && Array.isArray(res.data)) {
                        setNotices(res.data);
                    }
                })
                .catch(() => {});
            await dispatch(fetchHomeData(params))?.unwrap();
        } catch (error) {
            console.log('Home fetchData error ---> ', error);
        }
    }

    const handleWithdrawPress = () => {
        if (companyData?.withdrawalEnabled === false) {
            showToast(
                'error',
                companyData?.withdrawalNotice || 'Withdrawals are currently disabled. Please try again later.',
            );
            return;
        }
        navigation.navigate('WithdrawCash');
    };

    useEffect(() => {
        fetchData();
        // Betting open/closed comes from the server, so re-download it every minute and on app resume.
        const refreshMarkets = () => dispatch(fetchMarkets('home'));
        const interval = setInterval(refreshMarkets, 60000);
        const sub = AppState.addEventListener('change', (state) => state === 'active' && refreshMarkets());
        return () => {
            clearInterval(interval);
            sub.remove();
        };
    }, []);

    const onRefresh = useCallback(() => {
        fetchData({ isRefresh: true });
    }, [dispatch]);

    const GRID_ITEMS = [
        { 
            id: 1, 
            title: 'ADD MONEY', 
            icon: Plus, 
            color: COLORS.GREEN,
            gradient: [COLORS.GRADIENT_GREEN_START, COLORS.GRADIENT_GREEN_END],
            onPress: () => navigation.navigate('AddMoney') 
        },
        { 
            id: 2, 
            title: 'WITHDRAW', 
            icon: ArrowDown, 
            color: COLORS.RED,
            gradient: [COLORS.GRADIENT_RED_START, COLORS.GRADIENT_RED_END],
            onPress: handleWithdrawPress,
        },
        { 
            id: 3, 
            title: 'DISAWAR', 
            icon: Play, 
            color: COLORS.BLUE,
            gradient: ['#2563EB', '#1D4ED8'],
            onPress: () => navigation.navigate('LiveGames', { title: 'Disawar' }),
            fill: true 
        },
        { 
            id: 4, 
            title: 'HISTORY', 
            icon: History, 
            color: COLORS.PRIMARY,
            gradient: [COLORS.GRADIENT_START, COLORS.PRIMARY_LIGHT],
            onPress: () => navigation.navigate('TransactionHistory'),
        },
        { 
            id: 5, 
            title: 'WHATSAPP', 
            icon: MessageCircle, 
            color: COLORS.GREEN_DARK,
            gradient: ['#25D366', '#128C7E'],
            onPress: () => companyData?.whatsappNo && openWhatsApp(companyData.whatsappNo),
            fill: true 
        },
        { 
            id: 6, 
            title: 'GAME RATE', 
            icon: ClipboardList, 
            color: COLORS.PRIMARY_DARK,
            gradient: [COLORS.GRADIENT_START, COLORS.GRADIENT_END],
            onPress: () => navigation.navigate('RateList') 
        }
    ];

    return (
        <MainView topSafe={true}>
            <HomeHeader balance={wallet?.totalBalance} />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={COLORS.PRIMARY}
                        colors={[COLORS.PRIMARY]}
                    />
                }
            >

                <View style={styles.gridContainer}>
                    {GRID_ITEMS.map((item) => {
                        const IconComponent = item.icon;
                        return (
                            <TouchableOpacity
                                key={item.id}
                                onPress={item.onPress}
                                activeOpacity={0.85}
                                style={styles.gridButtonWrapper}
                            >
                                <LinearGradient
                                    colors={item.gradient}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                    style={styles.gridButton}
                                >
                                    <View style={styles.iconCircle}>
                                        <IconComponent 
                                            size={RF(18)} 
                                            color={item.color} 
                                            strokeWidth={item.fill ? undefined : 3} 
                                            fill={item.fill ? item.color : undefined}
                                        />
                                    </View>
                                    <Text style={styles.gridButtonText}>{item.title}</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {(Boolean(companyData?.homeText) || notices.length > 0) && (
                    <TouchableOpacity
                        style={styles.noticeBanner}
                        activeOpacity={0.85}
                        onPress={() => setShowModal(true)}
                    >
                        <Megaphone size={RF(16)} color={COLORS.PRIMARY} />
                        <Text numberOfLines={2} style={styles.noticeBannerText}>
                            {companyData?.homeText || notices[0]?.content || notices[0]?.title}
                        </Text>
                    </TouchableOpacity>
                )}

                <View style={styles.marketsSection}>
                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleRow}>
                            <TrendingUp size={RF(20)} color={COLORS.PRIMARY} />
                            <Text style={styles.sectionTitle}>Live Markets</Text>
                        </View>
                        <Text style={styles.sectionSubtitle}>
                            {sortedHomeMarkets.length} matka market{sortedHomeMarkets.length === 1 ? '' : 's'}
                        </Text>
                    </View>
                    
                    {marketsLoading && sortedHomeMarkets.length === 0 ? (
                        <Loader />
                    ) : sortedHomeMarkets.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyMarketsText}>
                                No markets available right now. Pull to refresh.
                            </Text>
                        </View>
                    ) : (
                        <View style={styles.marketsList}>
                            {sortedHomeMarkets.map((item, index) => (
                                <MarketCard
                                    key={item._id}
                                    item={item}
                                    index={index}
                                    onPress={() => navigation.navigate('GameList', { market: item })}
                                />
                            ))}
                        </View>
                    )}
                </View>
            </ScrollView>

            <WelcomeModal
                visible={showModal}
                onClose={() => setShowModal(false)}
                userName={user?.name || 'Player'}
                companyData={companyData}
                notices={notices}
            />

            <WhatsAppButton phoneNumber={companyData?.contact?.whatsapp || companyData?.whatsappNo} />
        </MainView>
    );
};

export default HomeScreen;

const styles = StyleSheet.create({
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: RF(16),
        paddingBottom: RF(30),
        backgroundColor: COLORS.BACKGROUND,
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginTop: RF(20),
        rowGap: RF(14),
    },
    gridButtonWrapper: {
        width: '48%',
        borderRadius: RF(16),
        overflow: 'hidden',
        elevation: 6,
        shadowColor: COLORS.PRIMARY,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: RF(8),
    },
    gridButton: {
        height: RF(56),
        borderRadius: RF(16),
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: RF(10),
    },
    iconCircle: {
        width: RF(36),
        height: RF(36),
        borderRadius: RF(18),
        backgroundColor: COLORS.WHITE,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.BLACK,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: RF(4),
        elevation: 4,
    },
    gridButtonText: {
        color: COLORS.WHITE,
        fontFamily: FONTS.BOLD,
        fontSize: RF(12),
        flex: 1,
        textAlign: 'center',
        marginRight: RF(8),
    },
    marketsSection: {
        marginTop: RF(28),
    },
    noticeBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: RF(10),
        marginTop: RF(16),
        paddingVertical: RF(10),
        paddingHorizontal: RF(14),
        backgroundColor: COLORS.WHITE,
        borderRadius: RF(12),
        borderLeftWidth: 4,
        borderLeftColor: COLORS.PRIMARY,
        elevation: 2,
    },
    noticeBannerText: {
        flex: 1,
        fontSize: RF(12.5),
        fontFamily: FONTS.MEDIUM,
        color: COLORS.PRIMARY_DARK,
    },
    sectionHeader: {
        marginBottom: RF(16),
    },
    sectionTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: RF(8),
    },
    sectionTitle: {
        color: COLORS.PRIMARY_DARK,
        fontSize: RF(20),
        fontFamily: FONTS.BOLD,
    },
    sectionSubtitle: {
        color: COLORS.SECONDARY,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        marginTop: RF(6),
    },
    emptyContainer: {
        backgroundColor: COLORS.WHITE,
        borderRadius: RF(16),
        padding: RF(32),
        alignItems: 'center',
        shadowColor: COLORS.BLACK,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: RF(8),
        elevation: 4,
    },
    emptyMarketsText: {
        color: COLORS.TEXT_SECONDARY,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
        textAlign: 'center',
    },
    marketsList: {
        gap: RF(12),
    },
});
