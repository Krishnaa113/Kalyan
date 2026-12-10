import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MainView from '../../../shared/components/layout/MainView';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { getApi } from '../../../shared/services/api';
import { fetchMarkets } from '../../home/store/homeSlice';
import { buildChartWeeks } from '../utils/chartUtils';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const ChartScreen = ({ route }) => {
    const insets = useSafeAreaInsets();
    const dispatch = useDispatch();
    const { homeMarkets, disawarMarkets } = useSelector((state) => state.home);
    const markets = useMemo(() => [...(homeMarkets || []), ...(disawarMarkets || [])], [homeMarkets, disawarMarkets]);

    const [marketId, setMarketId] = useState(route?.params?.marketId || null);
    const [type, setType] = useState(route?.params?.type || 'jodi');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!homeMarkets?.length) dispatch(fetchMarkets('home'));
        if (!disawarMarkets?.length) dispatch(fetchMarkets('disawar'));
    }, []); // eslint-disable-line react-hooks/exhaustive-deps -- load the market lists once

    useEffect(() => {
        if (!marketId && markets.length) setMarketId(markets[0]._id);
    }, [marketId, markets]);

    useEffect(() => {
        if (!marketId) return;
        let active = true;
        setLoading(true);
        setError('');
        getApi('results', { params: { marketId } })
            .then((res) => active && setResults(res?.data?.data || []))
            .catch(() => active && setError('Could not load chart. Check your internet and open Charts again.'))
            .finally(() => active && setLoading(false));
        return () => { active = false; };
    }, [marketId]);

    const weeks = useMemo(() => buildChartWeeks(results), [results]);
    const isPanel = type === 'panel';

    const renderCell = (day, index) => (
        <View key={index} style={styles.cell}>
            {isPanel ? (
                <>
                    <Text style={styles.pannaText}>{day?.open || '***'}</Text>
                    <Text style={styles.jodiSmall}>{day?.jodi || '**'}</Text>
                    <Text style={styles.pannaText}>{day?.close || '***'}</Text>
                </>
            ) : (
                <Text style={styles.jodiText}>{day?.jodi || '**'}</Text>
            )}
        </View>
    );

    const header = (
        <View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                {markets.map((m) => {
                    const active = m._id === marketId;
                    return (
                        <TouchableOpacity
                            key={m._id}
                            style={[styles.chip, active && styles.chipActive]}
                            onPress={() => setMarketId(m._id)}
                            accessibilityRole="button"
                            accessibilityState={{ selected: active }}
                        >
                            <Text style={[styles.chipText, active && styles.chipTextActive]}>{m.market_name}</Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>

            <View style={styles.toggleRow}>
                {[['jodi', 'Jodi Chart'], ['panel', 'Panel Chart']].map(([key, label]) => {
                    const active = type === key;
                    return (
                        <TouchableOpacity
                            key={key}
                            style={[styles.toggle, active && styles.toggleActive]}
                            onPress={() => setType(key)}
                            accessibilityRole="button"
                            accessibilityState={{ selected: active }}
                        >
                            <Text style={[styles.toggleText, active && styles.toggleTextActive]}>{label}</Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            <View style={[styles.row, styles.headRow]}>
                <View style={styles.weekCell}><Text style={styles.headText}>Week</Text></View>
                {DAYS.map((d) => (
                    <View key={d} style={styles.cell}><Text style={styles.headText}>{d}</Text></View>
                ))}
            </View>
        </View>
    );

    return (
        <MainView topSafe={true}>
            <CustomHeader title="Charts" />
            <FlatList
                data={loading ? [] : weeks}
                keyExtractor={(item) => item.key}
                ListHeaderComponent={header}
                stickyHeaderIndices={[0]}
                contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + RF(16) }]}
                ListEmptyComponent={
                    <View style={styles.empty}>
                        {loading ? (
                            <ActivityIndicator color={COLORS.PRIMARY} />
                        ) : (
                            <Text style={styles.emptyText}>{error || 'No results declared for this market yet.'}</Text>
                        )}
                    </View>
                }
                renderItem={({ item }) => (
                    <View style={styles.row}>
                        <View style={styles.weekCell}><Text style={styles.weekText}>{item.label}</Text></View>
                        {item.days.map(renderCell)}
                    </View>
                )}
            />
        </MainView>
    );
};

export default ChartScreen;

const styles = StyleSheet.create({
    listContent: {
        flexGrow: 1,
        paddingHorizontal: RF(10),
        backgroundColor: COLORS.SURFACE,
    },
    chipRow: {
        gap: RF(8),
        paddingVertical: RF(12),
    },
    chip: {
        paddingHorizontal: RF(14),
        paddingVertical: RF(8),
        borderRadius: RF(20),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        backgroundColor: COLORS.WHITE,
    },
    chipActive: {
        backgroundColor: COLORS.PRIMARY,
        borderColor: COLORS.PRIMARY_DARK,
    },
    chipText: {
        color: COLORS.TEXT_PRIMARY,
        fontFamily: FONTS.MEDIUM,
        fontSize: RF(13),
        textTransform: 'capitalize',
    },
    chipTextActive: {
        color: COLORS.WHITE,
    },
    toggleRow: {
        flexDirection: 'row',
        gap: RF(10),
        marginBottom: RF(12),
    },
    toggle: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: RF(10),
        borderRadius: RF(10),
        borderWidth: 1.5,
        borderColor: COLORS.GREY_LIGHT,
        backgroundColor: COLORS.WHITE,
    },
    toggleActive: {
        backgroundColor: COLORS.PRIMARY,
        borderColor: COLORS.PRIMARY_DARK,
    },
    toggleText: {
        color: COLORS.TEXT_PRIMARY,
        fontFamily: FONTS.BOLD,
        fontSize: RF(14),
    },
    toggleTextActive: {
        color: COLORS.WHITE,
    },
    row: {
        flexDirection: 'row',
        backgroundColor: COLORS.WHITE,
        borderBottomWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    headRow: {
        backgroundColor: COLORS.PRIMARY,
    },
    weekCell: {
        width: RF(44),
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: RF(6),
        borderRightWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    cell: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: RF(6),
        borderRightWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    headText: {
        color: COLORS.WHITE,
        fontFamily: FONTS.BOLD,
        fontSize: RF(11),
    },
    weekText: {
        color: COLORS.TEXT_SECONDARY,
        fontFamily: FONTS.MEDIUM,
        fontSize: RF(9),
        textAlign: 'center',
    },
    jodiText: {
        color: COLORS.BLACK,
        fontFamily: FONTS.BOLD,
        fontSize: RF(15),
    },
    jodiSmall: {
        color: COLORS.PRIMARY_DARK,
        fontFamily: FONTS.BOLD,
        fontSize: RF(13),
        marginVertical: RF(1),
    },
    pannaText: {
        color: COLORS.TEXT_SECONDARY,
        fontFamily: FONTS.MEDIUM,
        fontSize: RF(10),
    },
    empty: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: RF(30),
    },
    emptyText: {
        color: COLORS.TEXT_SECONDARY,
        fontFamily: FONTS.MEDIUM,
        fontSize: RF(14),
        textAlign: 'center',
    },
});
