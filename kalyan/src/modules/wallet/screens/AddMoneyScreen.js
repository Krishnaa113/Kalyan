import { useState, useCallback } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import PrimaryButton from '../../../shared/components/button/PrimaryButton';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import MainView from '../../../shared/components/layout/MainView';
import { COLORS, FONTS, RF, SIZES } from '../../../shared/constant';
import { useToast } from '../../../shared/context/ToastContext';
import AmountInputCard from '../components/AmountInputCard';
import { postApi } from '../../../shared/services/api';
import { companyData as fetchCompanyData } from '../../../store/slices/companySlice';

const getPaymentUrl = (orderData) => {
    if (!orderData) return null;

    return (
        orderData.paymentUrl
        || orderData?.result?.payment_url
        || orderData?.payment_url
        || orderData?.gatewayData?.result?.payment_url
        || orderData?.trustopeData?.result?.payment_url
        || orderData?.trustopeData?.payment_url
        || orderData?.data?.result?.payment_url
        || orderData?.data?.payment_url
        || null
    );
};

const getGatewayLabel = (gateway) => (gateway === 'pay0' ? 'Pay0' : 'Trustope');

const AddMoneyScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const { loading } = useSelector((state) => state.wallet);
    const { user } = useSelector((state) => state.profile);
    const { data: companyData } = useSelector((state) => state.company);

    const { showToast } = useToast();

    const [amount, setAmount] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const refreshCompany = useCallback(() => {
        dispatch(fetchCompanyData());
    }, [dispatch]);

    useFocusEffect(
        useCallback(() => {
            refreshCompany();
        }, [refreshCompany]),
    );

    const activeGateway = companyData?.paymentGateway === 'pay0' ? 'pay0' : 'trustope';
    const minDeposit = Number(companyData?.limits?.minDeposit || 100);
    const maxDeposit = Number(companyData?.limits?.maxDeposit || 25000);

    const handleAmountChange = (v) => {
        // Keep only digits
        let cleanValue = v.replace(/[^0-9]/g, '');
        // Remove leading zeros
        cleanValue = cleanValue.replace(/^0+/, '');

        // Limit to 6 digits
        if (cleanValue.length > 6) {
            cleanValue = cleanValue.slice(0, 6);
        }

        const numValue = parseInt(cleanValue);
        if (maxDeposit > 0 && numValue > maxDeposit) {
            setAmount(String(maxDeposit));
        } else {
            setAmount(cleanValue);
        }
    };


    async function handleAddNow() {
        const numAmount = parseInt(amount);
        const userId = user?._id || user?.id;

        if (!userId) {
            showToast('error', 'Please log in again to add money');
            return;
        }

        if (isNaN(numAmount) || numAmount < minDeposit || (maxDeposit > 0 && numAmount > maxDeposit)) {
            showToast('error', `न्यूनतम राशि ₹${minDeposit}${maxDeposit > 0 ? ` और अधिकतम राशि ₹${maxDeposit}` : ''} है`);
            return;
        }
        try {
            setSubmitting(true);
            console.log('[AddMoney] Creating payment order, company gateway:', companyData?.paymentGateway, 'amount:', numAmount);
            const createOrderResponse = await postApi(`/wallet/payment/create-order/${userId}`, {
                amount: numAmount,
            });
            console.log('[AddMoney] Create order response:', createOrderResponse);

            if (createOrderResponse.data?.success) {
                const orderPayload = createOrderResponse.data.data;
                const { orderId, depositRequestId, gateway } = orderPayload;
                const paymentUrl = getPaymentUrl(orderPayload);
                const resolvedGateway = gateway || activeGateway;

                if (paymentUrl) {
                    navigation.navigate('TrustopeCheckout', {
                        paymentUrl,
                        orderId,
                        depositRequestId,
                        gateway: resolvedGateway,
                    });
                } else {
                    showToast('error', 'Payment page URL not received from gateway');
                }
            } else {
                const errMsg = createOrderResponse.data?.message || 'Failed to create payment order';
                showToast('error', errMsg);
            }
        } catch (error) {
            console.error('[AddMoney] Payment error:', error);
            const message = typeof error === 'string' ? error : (error?.message || 'Something went wrong');
            showToast('error', message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <MainView topSafe={true}>
            <CustomHeader title="Add Money" />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    {/* Amount Input Section */}
                    <AmountInputCard
                        amount={amount}
                        onAmountChange={handleAmountChange}
                    />

                    {/* Note Section */}
                    <Text style={styles.noteText}>
                        Note: न्यूनतम राशि ₹{minDeposit}{maxDeposit > 0 ? ` और अधिकतम राशि ₹${maxDeposit}` : ''} है
                    </Text>

                    <PrimaryButton
                        title={`Pay with ${getGatewayLabel(activeGateway)}`}
                        onPress={handleAddNow}
                        loading={loading || submitting}
                    />

                    <TouchableOpacity
                        style={styles.manualDepositBtn}
                        activeOpacity={0.85}
                        onPress={() => navigation.navigate('UPIBarcode', { initialAmount: amount })}
                    >
                        <Text style={styles.manualDepositText}>Or Pay Manually via QR / UPI ID</Text>
                    </TouchableOpacity>

                    {/* WhatsApp Support Section */}
                    {/* <WhatsAppSupport number="+91 0011223344" /> */}

                </ScrollView>
            </KeyboardAvoidingView>
        </MainView>
    );
};

export default AddMoneyScreen;

const styles = StyleSheet.create({
    scrollContent: {
        paddingHorizontal: RF(20),
        paddingBottom: RF(30),
    },
    noteText: {
        color: COLORS.BLACK,
        fontSize: RF(15),
        fontFamily: FONTS.MEDIUM,
        textAlign: 'center',
        marginTop: RF(25),
        lineHeight: RF(22),
        marginBottom: SIZES.HEIGHT * 0.05
    },
    buttonContainer: {
        marginTop: RF(30),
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
    },
    methodContainer: {
        flexDirection: 'row',
        marginTop: RF(20),
        marginBottom: RF(20),
        backgroundColor: COLORS.GREY_LIGHT,
        borderRadius: RF(10),
        padding: RF(5),
    },
    methodButton: {
        flex: 1,
        paddingVertical: RF(12),
        borderRadius: RF(8),
        alignItems: 'center',
    },
    methodButtonActive: {
        backgroundColor: COLORS.YELLOW,
    },
    methodButtonText: {
        color: COLORS.SECONDARY,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
    },
    methodButtonTextActive: {
        color: COLORS.BLACK,
        fontFamily: FONTS.BOLD,
    },
    upiAppsContainer: {
        marginTop: RF(20),
        marginBottom: RF(20),
    },
    upiAppsLabel: {
        color: COLORS.BLACK,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
        marginBottom: RF(15),
    },
    upiAppsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    upiAppCard: {
        width: '48%',
        backgroundColor: COLORS.SURFACE,
        borderRadius: RF(10),
        padding: RF(15),
        alignItems: 'center',
        marginBottom: RF(10),
        borderWidth: 2,
        borderColor: COLORS.GREY_LIGHT,
    },
    upiAppCardActive: {
        borderColor: COLORS.PRIMARY,
        backgroundColor: COLORS.BACKGROUND,
    },
    upiAppIcon: {
        width: RF(50),
        height: RF(50),
        borderRadius: RF(25),
        backgroundColor: COLORS.GREY_LIGHT,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: RF(8),
    },
    upiAppIconActive: {
        backgroundColor: COLORS.PRIMARY,
    },
    upiAppIconText: {
        fontSize: RF(20),
        fontWeight: 'bold',
        color: COLORS.BLACK,
    },
    upiAppIconTextActive: {
        color: COLORS.WHITE,
    },
    upiAppName: {
        color: COLORS.BLACK,
        fontSize: RF(12),
        fontFamily: FONTS.MEDIUM,
        textAlign: 'center',
    },
    upiAppNameActive: {
        color: COLORS.BLACK,
        fontFamily: FONTS.BOLD,
    },
    manualDepositBtn: {
        marginTop: RF(14),
        paddingVertical: RF(13),
        borderRadius: RF(12),
        borderWidth: 1,
        borderColor: COLORS.PRIMARY,
        alignItems: 'center',
        backgroundColor: COLORS.WHITE,
    },
    manualDepositText: {
        color: COLORS.PRIMARY,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
    },
});
