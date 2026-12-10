import React, { useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import HTMLView from 'react-native-htmlview';
import MainView from '../../../shared/components/layout/MainView';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { companyData as fetchCompanyData } from '../../../store/slices/companySlice';
import { openBrowser } from '../../../shared/utils/linkingUtils';

const HowToPlayScreen = () => {
    const insets = useSafeAreaInsets();
    const dispatch = useDispatch();
    const { data: companyData } = useSelector((state) => state.company);

    useEffect(() => {
        dispatch(fetchCompanyData());
    }, [dispatch]);

    const adminContent = companyData?.howToPlay?.content?.trim() || '';
    const videoLink = companyData?.howToPlay?.videoLink?.trim() || '';
    const isHtml = /<[a-z][\s\S]*>/i.test(adminContent);

    return (
        <MainView topSafe={true}>
            <CustomHeader title="How To Play" />
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + RF(30) }]}
            >
                {Boolean(videoLink) && (
                    <TouchableOpacity
                        style={styles.videoButton}
                        activeOpacity={0.85}
                        onPress={() => openBrowser(videoLink)}
                    >
                        <Text style={styles.videoButtonText}>Watch How To Play Video</Text>
                    </TouchableOpacity>
                )}

                <View style={styles.contentCard}>
                    {adminContent ? (
                        isHtml ? (
                            <HTMLView value={adminContent} stylesheet={htmlStyles} />
                        ) : (
                            <Text style={styles.descriptionText}>{adminContent}</Text>
                        )
                    ) : (
                        <>
                    <Text style={styles.descriptionText}>
                        In matka game when you play the game then you have 100 numbers. 00 to 99. You play with the jodi single and crossing. Then where you play the game you can connect with that and get your money.before playing the matka game you confirm that his good well is the market. Firstly play with small amount after that if you sure it's trustable then you play with big amount. In tha matka the game play with many ways. The most famous two way is this.
                    </Text>

                    <Text style={styles.sectionTitle}>Jodi game</Text>
                    <Text style={styles.subText}>
                        You can pick satta number from 00 to 99 Like 23,34,45,52,22,00
                    </Text>

                    <Text style={styles.sectionTitle}>Crossing game</Text>
                    <Text style={styles.subText}>
                        Like 3×3 || 4×4 || 5×5 you can play like this
                    </Text>

                    {/* Dotted Table Section */}
                    <View style={styles.dottedContainer}>
                        <View style={styles.tableRow}>
                            <Text style={styles.tableHeaderPrimary}>Crossing</Text>
                            <Text style={styles.tableHeaderSecondary}>Cr Number{"\n"}oss{"\n"}ing{"\n"}no.</Text>
                        </View>

                        <View style={styles.tableRow}>
                            <Text style={styles.tableLabel}>3×39 numbers</Text>
                            <Text style={styles.tableValue}>23 22,23,24,32,33,34 42,43,{"\n"}44, 4</Text>
                        </View>

                        <View style={[styles.tableRow, { marginTop: RF(20) }]}>
                            <Text style={styles.tableLabel}>4×4 = 16{"\n"}numbers</Text>
                            <Text style={styles.tableValue}>23 22,23,24,25,32,33,{"\n"}45 34,35,42,43,44,45,{"\n"}52,53,54,55.</Text>
                        </View>
                    </View>

                    {/* Calculation Section */}
                    <View style={styles.calcContainer}>
                        <Text style={styles.calcText}>1 Amount 95 Amount = 95 Amount</Text>
                        <Text style={styles.calcText}>10 Amount x 95 Amount = 950 Amount</Text>
                    </View>

                    <Text style={styles.sectionTitle}>Haruf</Text>
                    <Text style={styles.subText}>1 Amount x 9 Amount= 9 Amount</Text>
                        </>
                    )}
                </View>
            </ScrollView>
        </MainView>
    );
};

export default HowToPlayScreen;

const styles = StyleSheet.create({
    scrollContent: {
        paddingHorizontal: RF(15),
        paddingTop: RF(10),
        backgroundColor: COLORS.SURFACE,
    },
    contentCard: {
        backgroundColor: COLORS.SURFACE,
        borderRadius: RF(15),
        padding: RF(20),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    descriptionText: {
        color: COLORS.SECONDARY,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        lineHeight: RF(22),
        marginBottom: RF(25),
    },
    sectionTitle: {
        color: COLORS.BLACK,
        fontSize: RF(18),
        fontFamily: FONTS.MEDIUM,
        marginTop: RF(20),
        marginBottom: RF(8),
    },
    subText: {
        color: COLORS.SECONDARY,
        fontSize: RF(15),
        fontFamily: FONTS.REGULAR,
        lineHeight: RF(22),
    },
    dottedContainer: {
        borderWidth: 1.5,
        borderColor: COLORS.GREY_LIGHT,
        borderStyle: 'dashed',
        borderRadius: RF(10),
        padding: RF(15),
        marginTop: RF(25),
    },
    tableRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: RF(10),
    },
    tableHeaderPrimary: {
        color: COLORS.PRIMARY,
        fontSize: RF(15),
        fontFamily: FONTS.MEDIUM,
        width: '35%',
    },
    tableHeaderSecondary: {
        color: COLORS.PRIMARY,
        fontSize: RF(15),
        fontFamily: FONTS.MEDIUM,
        width: '60%',
    },
    tableLabel: {
        color: COLORS.BLACK,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        width: '35%',
    },
    tableValue: {
        color: COLORS.SECONDARY,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        width: '60%',
        lineHeight: RF(20),
    },
    calcContainer: {
        backgroundColor: COLORS.BLACK,
        borderRadius: RF(10),
        padding: RF(15),
        marginTop: RF(30),
        marginBottom: RF(20),
    },
    calcText: {
        color: COLORS.WHITE,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        textAlign: 'center',
        marginVertical: RF(2),
    },
    videoButton: {
        backgroundColor: COLORS.PRIMARY,
        paddingVertical: RF(12),
        borderRadius: RF(10),
        alignItems: 'center',
        marginBottom: RF(12),
    },
    videoButtonText: {
        color: COLORS.WHITE,
        fontSize: RF(14),
        fontFamily: FONTS.BOLD,
    },
});

const htmlStyles = StyleSheet.create({
    p: {
        color: COLORS.SECONDARY,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        lineHeight: RF(22),
    },
    h1: {
        color: COLORS.BLACK,
        fontSize: RF(18),
        fontFamily: FONTS.BOLD,
    },
    h2: {
        color: COLORS.BLACK,
        fontSize: RF(16),
        fontFamily: FONTS.BOLD,
    },
    li: {
        color: COLORS.SECONDARY,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
    },
});
