import React from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity, Text, Alert } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Clipboard from '@react-native-clipboard/clipboard';
import MainView from '../../../shared/components/layout/MainView';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import { COLORS, FONTS, RF } from '../../../shared/constant';

// Share & Earn Module Components
import CommissionCard from '../components/CommissionCard';
import StatsRow from '../components/StatsRow';
import ReferralBox from '../components/ReferralBox';
import { useSelector } from 'react-redux';
import { useToast } from '../../../shared/context/ToastContext';
import { shareAppLink } from '../../../shared/services/share/shareFileService';
import { PLAY_STORE_URL } from '../../../shared/constant/appConfig';

const ShareEarnScreen = () => {

    const { showToast } = useToast();
    const { user } = useSelector((state) => state.profile);
    const { data: companyData } = useSelector(state => state.company);

    const handleExchange = () => {
        // Logic for exchange
    };

    const handleSendFriends = () => {
        shareAppLink({
            downloadLink: companyData?.appLink || companyData?.downloadLink || companyData?.webUrl || PLAY_STORE_URL,
            referralCode: user?.referralCode || '',
            shareMessage: companyData?.shareMessage || '',
        });
    };

    const handleCopyReferralCode = () => {
        if (user?.referralCode) {
            Clipboard.setString(user.referralCode);
            // showToast('info', 'Referral code copied to clipboard');
        }
    };

    return (
        <MainView topSafe={true}>
            <CustomHeader title="Invite & Earn" />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Commission Section */}
                <CommissionCard amount="0" />

                {/* Exchange Button */}
                <TouchableOpacity activeOpacity={0.8} onPress={handleExchange}>
                    <LinearGradient
                        colors={['#FFEFC2', '#F0A71E']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.gradientButton}
                    >
                        <Text style={styles.buttonText}>EXCHANGE</Text>
                    </LinearGradient>
                </TouchableOpacity>

                {/* People Added Stats */}
                {user?.totalPeopleAdded && (
                    <StatsRow label="Total people Added" value={user?.totalPeopleAdded} />

                )}

                {/* Referral Code Section */}
                <ReferralBox code={user?.referralCode} onCopy={handleCopyReferralCode} />

                {/* Send Friends Button */}
                <TouchableOpacity activeOpacity={0.8} onPress={handleSendFriends}>
                    <LinearGradient
                        colors={['#FFEFC2', '#F0A71E']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.gradientButton}
                    >
                        <Text style={[styles.buttonText, { textTransform: 'none' }]}>Send Friends</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </ScrollView>
        </MainView>
    );
};

export default ShareEarnScreen;

const styles = StyleSheet.create({
    scrollContent: {
        paddingHorizontal: RF(15),
        paddingBottom: RF(30),
        paddingTop: RF(10),
        backgroundColor: COLORS.SURFACE,
        flex: 1
    },
    gradientButton: {
        width: '100%',
        height: RF(55),
        borderRadius: RF(30),
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: COLORS.PRIMARY,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
    buttonText: {
        color: COLORS.BLACK,
        fontSize: RF(18),
        fontFamily: FONTS.BOLD || 'System',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
});
