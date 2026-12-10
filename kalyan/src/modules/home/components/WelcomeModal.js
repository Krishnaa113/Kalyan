import React from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { getRateRows } from '../../../shared/utils/gameRates';
import { COLORS, FONTS, RF } from '../../../shared/constant';

const WelcomeModal = ({ visible, onClose, userName = 'Player', companyData = null, notices = [] }) => {
    const appName = companyData?.name || 'Kalyan Matka';
    const helpline = companyData?.contact?.mobile || companyData?.phoneNo || '9100112233';
    const whatsapp = companyData?.contact?.whatsapp || companyData?.whatsappNo || helpline;
    const downloadUrl = companyData?.appLink || companyData?.webUrl || '';
    const welcomeBonus = Number(companyData?.limits?.welcomeBonus || 0);
    const activeNotices = Array.isArray(notices) ? notices.filter((n) => n?.isActive !== false) : [];
    const mainRates = getRateRows(companyData?.gameRates?.main);

    return (
        <Modal
            transparent={true}
            visible={visible}
            animationType="fade"
            onRequestClose={onClose}
            statusBarTranslucent

        >
            <View style={styles.overlay}>
                <View style={styles.modalContainer}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.headerText}>Welcome, {userName}</Text>
                    </View>

                    {/* Content */}
                    <ScrollView style={styles.contentScroll} showsVerticalScrollIndicator={false}>
                        <View style={styles.infoContainer}>
                            <Text style={styles.noticeTitle}>IMPORTANT NOTICE</Text>

                            <Text style={styles.infoText}>Welcome to {appName}!</Text>

                            {activeNotices.length > 0 ? (
                                activeNotices.map((notice, idx) => (
                                    <View key={notice._id || idx} style={{ marginTop: RF(10) }}>
                                        <Text style={styles.sectionTitle}>{notice.title}</Text>
                                        {Boolean(notice.content) && (
                                            <Text style={styles.listText}>{notice.content}</Text>
                                        )}
                                    </View>
                                ))
                            ) : companyData?.homeText ? (
                                <Text style={styles.listText}>{companyData.homeText}</Text>
                            ) : null}

                            {mainRates.length > 0 && (
                                <>
                                    <Text style={[styles.sectionTitle, { marginTop: RF(15) }]}>Game Rates:</Text>
                                    {mainRates.slice(0, 6).map((rate, idx) => (
                                        <Text key={idx} style={styles.listText}>
                                            {rate.game}: {rate.multiplier}
                                        </Text>
                                    ))}
                                </>
                            )}

                            {welcomeBonus > 0 && (
                                <>
                                    <Text style={[styles.sectionTitle, { marginTop: RF(15) }]}>Bonus Offer:</Text>
                                    <Text style={styles.listText}>₹{welcomeBonus} Welcome Bonus</Text>
                                </>
                            )}

                            <View style={styles.contactContainer}>
                                <Text style={styles.contactText}>Helpline: {helpline}</Text>
                                <Text style={styles.contactText}>WhatsApp: {whatsapp}</Text>
                            </View>

                            {Boolean(downloadUrl) && (
                                <View style={styles.downloadContainer}>
                                    <Text style={styles.downloadLabel}>Download / Website:</Text>
                                    <Text style={styles.downloadLink}>{downloadUrl}</Text>
                                </View>
                            )}
                        </View>
                    </ScrollView>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <TouchableOpacity activeOpacity={0.8} onPress={onClose} style={styles.buttonWrapper}>
                            <LinearGradient
                                colors={['#FFEFC2', '#F0A71E']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.closeButton}
                            >
                                <Text style={styles.closeButtonText}>Close</Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        <Text style={styles.footerNote}>Feel free to reach us if you have any query</Text>
                        <Text style={styles.supportInfo}>Customer Care: {helpline}</Text>
                        <Text style={styles.supportInfo}>Whatsapp: {whatsapp}</Text>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

export default WelcomeModal;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: RF(20),
    },
    modalContainer: {
        width: '100%',
        maxHeight: '80%',
        backgroundColor: '#1A1A1A',
        borderRadius: RF(15),
        overflow: 'hidden',
    },
    header: {
        backgroundColor: COLORS.BLACK,
        paddingVertical: RF(15),
        alignItems: 'center',
    },
    headerText: {
        color: COLORS.WHITE,
        fontSize: RF(18),
        fontFamily: FONTS.MEDIUM,
    },
    contentScroll: {
        paddingHorizontal: RF(20),
        paddingVertical: RF(15),
    },
    infoContainer: {
        paddingBottom: RF(20),
    },
    noticeTitle: {
        color: COLORS.WHITE,
        fontSize: RF(16),
        textAlign: 'center',
        marginBottom: RF(15),
    },
    infoText: {
        color: COLORS.WHITE,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        marginBottom: RF(8),
    },
    sectionTitle: {
        color: COLORS.WHITE,
        fontSize: RF(15),
        fontFamily: FONTS.MEDIUM,
        marginBottom: RF(10),
    },
    listText: {
        color: '#CCCCCC',
        fontSize: RF(13),
        fontFamily: FONTS.REGULAR,
        marginBottom: RF(5),
        paddingLeft: RF(5),
    },
    contactContainer: {
        marginTop: RF(20),
    },
    contactText: {
        color: COLORS.WHITE,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
        marginBottom: RF(5),
    },
    downloadContainer: {
        marginTop: RF(15),
    },
    downloadLabel: {
        color: '#BBBBBB',
        fontSize: RF(13),
    },
    downloadLink: {
        color: COLORS.PRIMARY,
        fontSize: RF(15),
        marginTop: RF(2),
    },
    footer: {
        backgroundColor: COLORS.BLACK,
        padding: RF(20),
        alignItems: 'center',
    },
    buttonWrapper: {
        width: '100%',
        marginBottom: RF(5),
    },
    closeButton: {
        width: '100%',
        height: RF(50),
        borderRadius: RF(25),
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeButtonText: {
        color: COLORS.BLACK,
        fontSize: RF(16),
        fontFamily: FONTS.BOLD || 'System',
    },
    footerNote: {
        color: COLORS.WHITE,
        fontSize: RF(13),
        fontFamily: FONTS.REGULAR,
    },
    supportInfo: {
        color: COLORS.PRIMARY,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
    },
});
