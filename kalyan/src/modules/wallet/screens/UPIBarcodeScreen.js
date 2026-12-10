import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image, TextInput, ScrollView, ActivityIndicator } from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import LinearGradient from 'react-native-linear-gradient';
import { Copy, Image as ImageIcon } from 'lucide-react-native';
import { useSelector, useDispatch } from 'react-redux';
import MainView from '../../../shared/components/layout/MainView';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { useToast } from '../../../shared/context/ToastContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getImageUrl } from '../../../shared/config/env';
import { getApi, postApi, postMediaApi } from '../../../shared/services/api';
import ImagePickerService from '../../../shared/services/mediapicker/imagePickerService';
import { companyData as fetchCompanyData } from '../../../store/slices/companySlice';

const UPIBarcodeScreen = ({ route, navigation }) => {
    const dispatch = useDispatch();
    const { data: companyData } = useSelector((state) => state.company);
    const { user } = useSelector((state) => state.profile);

    const [amount, setAmount] = useState(String(route?.params?.initialAmount || ''));
    const [utr, setUtr] = useState('');
    const [selectedUpiKey, setSelectedUpiKey] = useState('');
    const [qrBannerUrl, setQrBannerUrl] = useState('');
    const [proofImage, setProofImage] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const { showToast } = useToast();
    const safeAreaInsent = useSafeAreaInsets();

    const upiOptions = useMemo(() => {
        const upis = companyData?.upiIds || {};
        return [
            { key: 'googlePay', label: 'Google Pay', value: upis.googlePay },
            { key: 'phonePe', label: 'PhonePe', value: upis.phonePe },
            { key: 'paytm', label: 'Paytm', value: upis.paytm },
            { key: 'other', label: 'UPI', value: upis.other },
        ].filter((item) => item.value && String(item.value).trim());
    }, [companyData?.upiIds]);

    const activeUpi = useMemo(() => {
        if (!upiOptions.length) return '';
        const matched = upiOptions.find((u) => u.key === selectedUpiKey);
        return (matched || upiOptions[0]).value.trim();
    }, [upiOptions, selectedUpiKey]);

    useEffect(() => {
        dispatch(fetchCompanyData());
        getApi('banners?type=QR_CODE')
            .then((res) => {
                const list = res?.data || [];
                const firstQr = Array.isArray(list) ? list[0] : null;
                if (firstQr?.image || firstQr?.bannerImage) {
                    setQrBannerUrl(getImageUrl(firstQr.image || firstQr.bannerImage));
                }
            })
            .catch(() => {});
    }, [dispatch]);

    const handleCopy = (val) => {
        const toCopy = val || activeUpi;
        if (!toCopy) {
            showToast('error', 'No UPI ID configured');
            return;
        }
        Clipboard.setString(toCopy);
        showToast('success', 'UPI ID Copied');
    };

    const handlePickScreenshot = async () => {
        const picked = await ImagePickerService.pickImageFromGallery();
        if (picked) {
            setProofImage(picked);
        }
    };

    const handleSubmit = async () => {
        const userId = user?._id || user?.id;
        if (!userId) {
            showToast('error', 'Please log in again');
            return;
        }
        const numAmount = Number(amount);
        const minDep = Number(companyData?.limits?.minDeposit || 100);
        const maxDep = Number(companyData?.limits?.maxDeposit || 0);
        if (!numAmount || isNaN(numAmount) || numAmount < minDep || (maxDep > 0 && numAmount > maxDep)) {
            showToast('error', `Deposit amount must be at least ₹${minDep}${maxDep > 0 ? ` and at most ₹${maxDep}` : ''}`);
            return;
        }
        if (!utr.trim()) {
            showToast('error', 'Please enter UTR number');
            return;
        }

        try {
            setSubmitting(true);
            let res;
            if (proofImage?.uri) {
                const formData = new FormData();
                formData.append('amount', String(numAmount));
                formData.append('utrNumber', utr.trim());
                formData.append('paymentMethod', selectedUpiKey || 'UPI_QR');
                formData.append('paymentProof', {
                    uri: proofImage.uri,
                    type: proofImage.type || 'image/jpeg',
                    name: proofImage.name || `payment_${Date.now()}.jpg`,
                });
                res = await postMediaApi(`wallet/manual-deposit/${userId}`, formData);
            } else {
                res = await postApi(`wallet/manual-deposit/${userId}`, {
                    amount: numAmount,
                    utrNumber: utr.trim(),
                    paymentMethod: selectedUpiKey || 'UPI_QR',
                });
            }

            if (res?.data?.success || res?.success) {
                showToast('success', res?.data?.message || 'Deposit request submitted successfully');
                navigation?.goBack();
            } else {
                showToast('error', res?.data?.message || 'Submission failed');
            }
        } catch (error) {
            const msg = error?.response?.data?.message || (typeof error === 'string' ? error : error?.message) || 'Failed to submit deposit request';
            showToast('error', msg);
        } finally {
            setSubmitting(false);
        }
    };

    const bank = companyData?.bankDetails || {};
    const hasBank = Boolean(bank?.accountNo);
    const qrSourceUri = qrBannerUrl || (activeUpi ? `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(`upi://pay?pa=${activeUpi}`)}` : '');

    return (
        <MainView topSafe={true}>
            <CustomHeader title="UPI Barcode" />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: safeAreaInsent.bottom + RF(20) }]}
            >
                {/* QR Code Section */}
                {qrSourceUri ? (
                    <View style={styles.qrContainer}>
                        <Image
                            source={{ uri: qrSourceUri }}
                            style={styles.qrImage}
                            resizeMode="contain"
                        />
                    </View>
                ) : null}

                {/* Info Text */}
                <Text style={styles.infoText}>
                    यहां पर QR या UPI ID पर पेमेंट करके नीचे Amount और UTR नंबर सबमिट करें।
                </Text>

                {upiOptions.length > 1 && (
                    <View style={styles.chipRow}>
                        {upiOptions.map((opt) => {
                            const selected = (selectedUpiKey || upiOptions[0].key) === opt.key;
                            return (
                                <TouchableOpacity
                                    key={opt.key}
                                    style={[styles.upiChip, selected && styles.upiChipActive]}
                                    onPress={() => setSelectedUpiKey(opt.key)}
                                >
                                    <Text style={[styles.upiChipText, selected && styles.upiChipTextActive]}>
                                        {opt.label}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}

                {/* UPI ID Section */}
                {Boolean(activeUpi) && (
                    <View style={styles.upiIdWrapper}>
                        <Text style={styles.upiIdText} numberOfLines={1}>{activeUpi}</Text>
                        <TouchableOpacity onPress={() => handleCopy(activeUpi)} activeOpacity={0.7}>
                            <Copy size={RF(22)} color={COLORS.PRIMARY || '#F0A71E'} />
                        </TouchableOpacity>
                    </View>
                )}

                {/* Bank Details Section if configured */}
                {hasBank && (
                    <View style={styles.bankBox}>
                        <Text style={styles.bankTitle}>Bank Transfer Details</Text>
                        {Boolean(bank.holderName) && <Text style={styles.bankLine}>Holder: {bank.holderName}</Text>}
                        {Boolean(bank.bankName) && <Text style={styles.bankLine}>Bank: {bank.bankName}{bank.branch ? ` (${bank.branch})` : ''}</Text>}
                        <Text style={styles.bankLine}>A/C No: {bank.accountNo}</Text>
                        {Boolean(bank.ifsc) && <Text style={styles.bankLine}>IFSC: {bank.ifsc}</Text>}
                    </View>
                )}

                {/* Amount Input */}
                <View style={styles.utrContainer}>
                    <TextInput
                        style={styles.utrInput}
                        placeholder="Deposit Amount (₹)"
                        placeholderTextColor={COLORS.GREY}
                        keyboardType="number-pad"
                        value={amount}
                        onChangeText={(v) => setAmount(v.replace(/[^0-9]/g, ''))}
                    />
                </View>

                {/* UTR Input Section */}
                <View style={styles.utrContainer}>
                    <TextInput
                        style={styles.utrInput}
                        placeholder="Transaction-ID/UTR-No"
                        placeholderTextColor={COLORS.GREY}
                        value={utr}
                        onChangeText={setUtr}
                    />
                </View>
                <Text style={styles.utrLabel}>यहाँ UTR नंबर डाले</Text>

                {/* Screenshot Upload Section */}
                <TouchableOpacity style={styles.uploadBox} activeOpacity={0.8} onPress={handlePickScreenshot}>
                    {proofImage?.uri ? (
                        <Image source={{ uri: proofImage.uri }} style={styles.proofPreview} resizeMode="cover" />
                    ) : (
                        <>
                            <ImageIcon size={RF(50)} color={COLORS.GREY} strokeWidth={1} />
                            <Text style={styles.uploadText}>Payment का स्क्रीनशाट यहा ढाले (Optional)</Text>
                        </>
                    )}
                </TouchableOpacity>

                {/* Submit Button */}
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleSubmit}
                    disabled={submitting}
                    style={[styles.buttonContainer, submitting && { opacity: 0.7 }]}
                >
                    <LinearGradient
                        colors={['#FFEFC2', '#F0A71E']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.gradientButton}
                    >
                        {submitting ? (
                            <ActivityIndicator color={COLORS.BLACK} />
                        ) : (
                            <Text style={styles.buttonText}>Submit</Text>
                        )}
                    </LinearGradient>
                </TouchableOpacity>

            </ScrollView>
        </MainView>
    );
};

export default UPIBarcodeScreen;

const styles = StyleSheet.create({
    scrollContent: {
        paddingHorizontal: RF(20),
        paddingBottom: RF(30),
        alignItems: 'center',
    },
    qrContainer: {
        backgroundColor: COLORS.WHITE,
        padding: RF(20),
        borderRadius: RF(12),
        marginTop: RF(20),
        width: RF(180),
        height: RF(180),
        justifyContent: 'center',
        alignItems: 'center',
    },
    qrImage: {
        width: '100%',
        height: '100%',
    },
    infoText: {
        color: COLORS.BLACK,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
        textAlign: 'center',
        marginTop: RF(20),
        lineHeight: RF(20),
    },
    upiIdWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.SURFACE,
        width: '100%',
        height: RF(60),
        borderRadius: RF(10),
        paddingHorizontal: RF(20),
        marginTop: RF(25),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    upiIdText: {
        color: COLORS.BLACK,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
    },
    utrContainer: {
        width: '100%',
        height: RF(60),
        backgroundColor: COLORS.SURFACE,
        borderRadius: RF(10),
        paddingHorizontal: RF(20),
        marginTop: RF(25),
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    utrInput: {
        color: COLORS.BLACK,
        fontSize: RF(16),
        fontFamily: FONTS.REGULAR,
    },
    utrLabel: {
        color: COLORS.BLACK,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
        marginTop: RF(10),
    },
    uploadBox: {
        width: '100%',
        height: RF(120),
        backgroundColor: COLORS.SURFACE,
        borderRadius: RF(15),
        marginTop: RF(30),
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        borderStyle: 'dashed',
    },
    uploadText: {
        color: COLORS.SECONDARY,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
        marginTop: RF(15),
    },
    buttonContainer: {
        width: '100%',
        marginTop: RF(40),
    },
    gradientButton: {
        width: '100%',
        height: RF(55),
        borderRadius: RF(30),
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonText: {
        color: COLORS.BLACK,
        fontSize: RF(18),
        fontFamily: FONTS.MEDIUM,
    },
    chipRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: RF(8),
        marginTop: RF(14),
        justifyContent: 'center',
    },
    upiChip: {
        paddingHorizontal: RF(12),
        paddingVertical: RF(6),
        borderRadius: RF(16),
        backgroundColor: COLORS.WHITE,
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    upiChipActive: {
        backgroundColor: COLORS.PRIMARY,
        borderColor: COLORS.PRIMARY,
    },
    upiChipText: {
        color: COLORS.BLACK,
        fontSize: RF(12),
        fontFamily: FONTS.MEDIUM,
    },
    upiChipTextActive: {
        color: COLORS.WHITE,
    },
    bankBox: {
        width: '100%',
        backgroundColor: COLORS.SURFACE,
        borderRadius: RF(10),
        padding: RF(14),
        marginTop: RF(16),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    bankTitle: {
        color: COLORS.BLACK,
        fontSize: RF(14),
        fontFamily: FONTS.BOLD,
        marginBottom: RF(6),
    },
    bankLine: {
        color: COLORS.SECONDARY,
        fontSize: RF(13),
        fontFamily: FONTS.REGULAR,
        marginBottom: RF(2),
    },
    proofPreview: {
        width: '100%',
        height: '100%',
        borderRadius: RF(14),
    },
});
