import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import MainView from '../../../shared/components/layout/MainView';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { companyData as fetchCompanyData } from '../../../store/slices/companySlice';
import { getRateRows } from '../../../shared/utils/gameRates';

const CompanyDetailsScreen = () => {
    const insets = useSafeAreaInsets();
    const dispatch = useDispatch();
    const { data: company } = useSelector((state) => state.company);
    const [activeTab, setActiveTab] = useState('main');

    useEffect(() => {
        dispatch(fetchCompanyData());
    }, [dispatch]);

    // Same rates the admin sets on Game Rates pages, which are also what winners are paid.
    const rateRows = getRateRows(company?.gameRates?.[activeTab], activeTab);

    return (
        <MainView topSafe={true}>
            <CustomHeader title="Rate List" />
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + RF(20) }]}
            >
                <View style={styles.tabRow}>
                    {[
                        { key: 'main', label: 'Main Market' },
                        { key: 'starline', label: 'Starline' },
                        { key: 'disawar', label: 'Disawar' },
                    ].map((tab) => (
                        <TouchableOpacity
                            key={tab.key}
                            style={[styles.tabButton, activeTab === tab.key && styles.tabButtonActive]}
                            onPress={() => setActiveTab(tab.key)}
                            activeOpacity={0.8}
                        >
                            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                                {tab.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.contentCard}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardHeaderTitle}>Game Rate List</Text>
                    </View>

                    <View style={styles.cardBody}>
                        {rateRows.length === 0 && (
                            <Text style={styles.gameMultiplier}>Rates not available right now.</Text>
                        )}
                        {rateRows.map((item, index) => (
                            <View key={index} style={styles.rateRow}>
                                <View style={styles.gameInfo}>
                                    <Text style={styles.gameName}>{item.game}</Text>
                                    <Text style={styles.gameMultiplier}>{item.multiplier}</Text>
                                </View>
                                <View style={styles.rateBox}>
                                    <Text style={styles.rateText}>{item.rate}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                </View>
            </ScrollView>
        </MainView>
    );
};

export default CompanyDetailsScreen;

const styles = StyleSheet.create({
    scrollContent: {
        paddingHorizontal: RF(20),
        paddingTop: RF(20),
        flexGrow: 1,
        backgroundColor: COLORS.SURFACE,
    },
    contentCard: {
        backgroundColor: COLORS.SURFACE,
        borderRadius: RF(12),
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        marginBottom: RF(20),
    },
    cardHeader: {
        backgroundColor: COLORS.BLACK,
        height: RF(50),
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardHeaderTitle: {
        color: COLORS.WHITE,
        fontSize: RF(18),
        fontFamily: FONTS.MEDIUM,
    },
    cardBody: {
        padding: RF(10),
    },
    rateRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: RF(12),
        paddingHorizontal: RF(10),
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GREY_LIGHT,
    },
    gameInfo: {
        flex: 1,
    },
    gameName: {
        color: COLORS.BLACK,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
    },
    gameMultiplier: {
        color: COLORS.SECONDARY,
        fontSize: RF(12),
        fontFamily: FONTS.REGULAR,
        marginTop: RF(4),
    },
    rateBox: {
        backgroundColor: COLORS.PRIMARY,
        paddingHorizontal: RF(12),
        paddingVertical: RF(6),
        borderRadius: RF(8),
    },
    rateText: {
        color: COLORS.WHITE,
        fontSize: RF(14),
        fontFamily: FONTS.BOLD,
    },
    tabRow: {
        flexDirection: 'row',
        gap: RF(8),
        marginBottom: RF(14),
    },
    tabButton: {
        flex: 1,
        paddingVertical: RF(10),
        borderRadius: RF(10),
        backgroundColor: COLORS.WHITE,
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        alignItems: 'center',
    },
    tabButtonActive: {
        backgroundColor: COLORS.PRIMARY,
        borderColor: COLORS.PRIMARY,
    },
    tabText: {
        color: COLORS.TEXT_SECONDARY,
        fontSize: RF(12),
        fontFamily: FONTS.MEDIUM,
    },
    tabTextActive: {
        color: COLORS.WHITE,
        fontFamily: FONTS.BOLD,
    },
});
