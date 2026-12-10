import React, { useState, useCallback } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    TextInput,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import MainView from '../../../shared/components/layout/MainView';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import BalanceCard from '../components/BalanceCard';
import PrimaryButton from '../../../shared/components/button/PrimaryButton';
import { withdrawMoney } from '../store/walletSlice';
import { companyData } from '../../../store/slices/companySlice';
import { useToast } from '../../../shared/context/ToastContext';

import { ChevronRight, Landmark, Smartphone } from 'lucide-react-native';

const InputField = ({ label, placeholder, value, onChangeText, keyboardType = 'default', maxLength, editable = true }) => (
    <View style={styles.inputContainer}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.inputWrapper}>
            <Text style={styles.currencyInInput}>₹</Text>
            <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor={COLORS.GREY}
                value={value}
                onChangeText={onChangeText}
                keyboardType={keyboardType}
                maxLength={maxLength}
                editable={editable}
            />
        </View>
    </View>
);

const WithdrawCashScreen = ({ route }) => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const safeAreaInsent = useSafeAreaInsets();
    const { showToast } = useToast();
    const { wallet, loading } = useSelector(state => state.wallet);
    const { data: companySettings } = useSelector(state => state.company);
    const [amount, setAmount] = useState('');

    const withdrawalsEnabled = companySettings?.withdrawalEnabled !== false;
    const minWithdraw = Number(companySettings?.limits?.minWithdrawal || 0);
    const maxWithdraw = Number(companySettings?.limits?.maxWithdrawal || 0);
    const withdrawOpenTime = companySettings?.limits?.withdrawOpenTime || '';
    const withdrawCloseTime = companySettings?.limits?.withdrawCloseTime || '';

    const parseTimeToMinutes = (timeStr) => {
        if (!timeStr || typeof timeStr !== 'string') return null;
        const match = timeStr.trim().toUpperCase().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/);
        if (!match) return null;
        let hours = parseInt(match[1], 10);
        const mins = parseInt(match[2], 10);
        const period = match[3];
        if (period === 'PM' && hours < 12) hours += 12;
        if (period === 'AM' && hours === 12) hours = 0;
        if (hours < 0 || hours > 23 || mins < 0 || mins > 59) return null;
        return hours * 60 + mins;
    };

    const isWithinWithdrawWindow = () => {
        const openMins = parseTimeToMinutes(withdrawOpenTime);
        const closeMins = parseTimeToMinutes(withdrawCloseTime);
        if (openMins === null || closeMins === null) return true;
        const nowIST = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
        const currentMins = nowIST.getUTCHours() * 60 + nowIST.getUTCMinutes();
        return openMins <= closeMins
            ? currentMins >= openMins && currentMins <= closeMins
            : currentMins >= openMins || currentMins <= closeMins;
    };

    useFocusEffect(
        useCallback(() => {
            dispatch(companyData());
        }, [dispatch]),
    );

    const handleAmountChange = (v) => {
        // Keep only digits (removes dot, comma, space etc)
        let cleanValue = v.replace(/[^0-9]/g, '');
        // Remove leading zeros
        cleanValue = cleanValue.replace(/^0+/, '');
        setAmount(cleanValue);
    };

    // State for selected bank
    const [selectedBank, setSelectedBank] = useState(null);

    const handleWithdraw = async () => {
        if (!withdrawalsEnabled) {
            showToast(
                'error',
                companySettings?.withdrawalNotice || 'Withdrawals are currently disabled. Please try again later.',
            );
            return;
        }

        if (!isWithinWithdrawWindow()) {
            showToast('error', `Withdrawals are open between ${withdrawOpenTime} and ${withdrawCloseTime} IST`);
            return;
        }

        const withdrawAmount = parseFloat(amount);
        if (!amount || isNaN(withdrawAmount) || withdrawAmount <= 0) {
            showToast('error', 'Please enter a valid amount');
            return;
        }

        if (minWithdraw > 0 && withdrawAmount < minWithdraw) {
            showToast('error', `Minimum withdrawal amount is ₹${minWithdraw}`);
            return;
        }

        if (maxWithdraw > 0 && withdrawAmount > maxWithdraw) {
            showToast('error', `Maximum withdrawal amount is ₹${maxWithdraw}`);
            return;
        }

        if (!selectedBank) {
            showToast('error', 'Please select a bank account');
            return;
        }

        const body = {
            amount: withdrawAmount,
            accountId: selectedBank?._id
        };

        try {
            const response = await dispatch(withdrawMoney(body)).unwrap();
            showToast('success', response?.message || 'Withdrawal request submitted successfully');
            setAmount('');
            navigation.goBack();
        } catch (error) {
            showToast('error', error || 'Failed to submit withdrawal request');
        }
    };

    return (
        <MainView topSafe={true}>
            <CustomHeader title="Withdraw cash" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={[styles.scrollContent, { paddingBottom: safeAreaInsent.bottom + RF(20) }]}
                >
                    {/* Balance Cards */}
                    <View style={{ flexDirection: 'row', gap: RF(10), marginTop: RF(20) }}>
                        <View style={{ flex: 1 }}>
                            <BalanceCard title="Winning" value={wallet?.winningBalance || 0} showBadge={true} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <BalanceCard title="Deposit" value={wallet?.depositBalance || 0} showBadge={false} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <BalanceCard title="Total" value={wallet?.totalBalance || 0} showBadge={false} />
                        </View>
                    </View>

                    {/* Withdrawal Notice / Closed State */}
                    {!withdrawalsEnabled ? (
                        <View style={[styles.noticeCard, styles.closedCard]}>
                            <Text style={styles.closedTitle}>Withdrawals are closed</Text>
                            <Text style={styles.noticeText}>
                                {companySettings?.withdrawalNotice
                                    || 'Withdrawals are currently disabled by admin. Please try again later.'}
                            </Text>
                        </View>
                    ) : (companySettings?.withdrawalNotice || minWithdraw > 0 || maxWithdraw > 0 || (withdrawOpenTime && withdrawCloseTime)) ? (
                        <View style={styles.noticeCard}>
                            <Text style={styles.noticeTitle}>Withdrawal Notice & Limits</Text>
                            {Boolean(companySettings?.withdrawalNotice) && (
                                <Text style={styles.noticeText}>
                                    {companySettings.withdrawalNotice}
                                </Text>
                            )}
                            {(minWithdraw > 0 || maxWithdraw > 0) && (
                                <Text style={styles.noticeText}>
                                    Limit: {minWithdraw > 0 ? `Min ₹${minWithdraw}` : ''}{minWithdraw > 0 && maxWithdraw > 0 ? ' • ' : ''}{maxWithdraw > 0 ? `Max ₹${maxWithdraw}` : ''}
                                </Text>
                            )}
                            {Boolean(withdrawOpenTime && withdrawCloseTime) && (
                                <Text style={styles.noticeText}>
                                    Timing: {withdrawOpenTime} to {withdrawCloseTime} IST
                                </Text>
                            )}
                        </View>
                    ) : null}

                    {/* Form Section */}
                    <View style={[styles.formCard, { backgroundColor: COLORS.SURFACE || '#1C1D21', opacity: withdrawalsEnabled ? 1 : 0.5 }]}>
                        <InputField
                            label="Withdraw Amount"
                            placeholder="0.00"
                            value={amount}
                            onChangeText={handleAmountChange}
                            keyboardType="number-pad"
                            maxLength={6}
                            editable={withdrawalsEnabled}
                        />
                    </View>

                    {/* Account Selection Button */}
                    <TouchableOpacity
                        style={[styles.selectionButton, !withdrawalsEnabled && styles.disabledControl]}
                        activeOpacity={0.8}
                        disabled={!withdrawalsEnabled}
                        onPress={() => navigation.navigate('Bank', {
                            isSelection: true,
                            onSelect: (item) => setSelectedBank(item)
                        })}
                    >
                        <View style={styles.selectionLeft}>
                            <Smartphone size={RF(20)} color={COLORS.PRIMARY} />
                            <Text style={styles.selectionText}>
                                {selectedBank ? 'Change Account' : 'Select Account'}
                            </Text>
                        </View>
                        <ChevronRight size={RF(20)} color={COLORS.GREY} />
                    </TouchableOpacity>

                    {/* Selected Bank Preview */}
                    {selectedBank && (
                        <View style={styles.selectedPreview}>
                            <View style={styles.previewHeader}>
                                <View style={styles.previewIconWrap}>
                                    {selectedBank.type === 'UPI' || selectedBank.type === 'MOBILE' ? (
                                        <Smartphone size={RF(18)} color={COLORS.BLACK} />
                                    ) : (
                                        <Landmark size={RF(18)} color={COLORS.BLACK} />
                                    )}
                                </View>
                                <View style={styles.previewInfo}>
                                    <Text style={styles.previewName}>
                                        {selectedBank.type === 'UPI' ? 'UPI / VPA' : selectedBank.type === 'MOBILE' ? 'Mobile Number' : selectedBank.bankName}
                                    </Text>
                                    <Text style={styles.previewValue}>
                                        {selectedBank.type === 'UPI' 
                                            ? selectedBank.upiId 
                                            : selectedBank.type === 'MOBILE' 
                                            ? selectedBank.mobileNumber 
                                            : `XXXX XXXX ${selectedBank.accountNumber?.slice(-4)}`}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    )}

                    {/* Action Buttons */}
                    <View style={styles.actionsRow}>
                        <PrimaryButton
                            title={withdrawalsEnabled ? 'WITHDRAW' : 'WITHDRAWALS CLOSED'}
                            onPress={handleWithdraw}
                            loading={loading}
                            disabled={!withdrawalsEnabled}
                            height={RF(50)}
                            textStyle={{ fontSize: RF(14) }}
                        />
                    </View>

                </ScrollView>
            </KeyboardAvoidingView>
        </MainView>
    );
};

export default WithdrawCashScreen;

const styles = StyleSheet.create({
    scrollContent: {
        paddingHorizontal: RF(20),
        paddingBottom: RF(30),
    },
    noticeCard: {
        backgroundColor: COLORS.SURFACE || '#1C1D21',
        borderRadius: RF(15),
        padding: RF(20),
        marginTop: RF(20),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    noticeTitle: {
        color: COLORS.BLACK,
        fontSize: RF(16),
        fontFamily: FONTS.BOLD,
        marginBottom: RF(10),
    },
    closedCard: {
        borderColor: COLORS.RED,
        backgroundColor: '#FFF5F5',
    },
    closedTitle: {
        color: COLORS.RED,
        fontSize: RF(16),
        fontFamily: FONTS.BOLD,
        marginBottom: RF(10),
    },
    disabledControl: {
        opacity: 0.5,
    },
    noticeText: {
        color: COLORS.GREY,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        lineHeight: RF(20),
    },
    formCard: {
        borderRadius: RF(15),
        padding: RF(20),
        marginTop: RF(20),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        backgroundColor: COLORS.SURFACE,
    },
    inputContainer: {
        marginBottom: RF(5),
    },
    label: {
        color: COLORS.BLACK,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        marginBottom: RF(8),
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.BACKGROUND,
        borderRadius: RF(8),
        paddingHorizontal: RF(15),
        height: RF(52),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    currencyInInput: {
        color: COLORS.BLACK,
        fontSize: RF(18),
        fontFamily: FONTS.MEDIUM,
        marginRight: RF(5),
    },
    input: {
        flex: 1,
        color: COLORS.BLACK,
        fontSize: RF(18),
        fontFamily: FONTS.MEDIUM,
    },
    actionsRow: {
        marginTop: RF(30),
    },
    selectionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.SURFACE,
        padding: RF(15),
        borderRadius: RF(12),
        marginTop: RF(20),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    selectionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: RF(12),
    },
    selectionText: {
        color: COLORS.BLACK,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
    },
    selectedPreview: {
        backgroundColor: COLORS.BACKGROUND,
        padding: RF(15),
        borderRadius: RF(12),
        marginTop: RF(12),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    previewHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: RF(15),
    },
    previewIconWrap: {
        width: RF(40),
        height: RF(40),
        borderRadius: RF(20),
        backgroundColor: COLORS.PRIMARY,
        justifyContent: 'center',
        alignItems: 'center',
    },
    previewInfo: {
        flex: 1,
    },
    previewName: {
        color: COLORS.BLACK,
        fontSize: RF(14),
        fontFamily: FONTS.BOLD,
    },
    previewValue: {
        color: COLORS.GREY,
        fontSize: RF(13),
        fontFamily: FONTS.REGULAR,
        marginTop: RF(2),
    },
});

