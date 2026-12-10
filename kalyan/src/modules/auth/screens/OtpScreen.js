import { useEffect, useRef, useState } from 'react';
import { Image, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

import PrimaryButton from '../../../shared/components/button/PrimaryButton';
import MainView from '../../../shared/components/layout/MainView';
import { COLORS, FONTS, IMAGES, SIZES } from '../../../shared/constant';
import { useToast } from '../../../shared/context/ToastContext';
import { getDeviceData } from '../../../shared/services/deviceInfo/deviceInfo';
import { RF } from '../../../shared/utils/responsiveFont';
import { setProfile } from '../../profile/store/profileSlice';
import { verifyOtp } from '../store/authSlice';
import { getFcmToken } from '../../../shared/services/firebase/notification';

const OtpScreen = ({ navigation, route }) => {

    const dispatch = useDispatch();
    const { loading } = useSelector((state) => state.auth);

    const safeAreaInsets = useSafeAreaInsets();
    const styles = createStyles(safeAreaInsets);

    const { showToast } = useToast();
    const mobile = route?.params?.mobile || '';
    const paramsOtp = route?.params?.otp || '';

    const [otp, setOtp] = useState(['', '', '', '']);
    const [deviceId, setDeviceId] = useState('');
    const [fcmToken, setFcmToken] = useState('');
    const inputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];
    const scrollRef = useRef(null);

    const handleOtpChange = (value, index) => {
        // Only allow 0-9 values
        const numericValue = value.replace(/[^0-9]/g, '');

        const newOtp = [...otp];
        newOtp[index] = numericValue;
        setOtp(newOtp);

        // Move to next input if value is entered
        if (numericValue.length > 0 && index < 3) {
            inputRefs[index + 1].current.focus();
        }
    };

    const handleKeyPress = (e, index) => {
        // Move to previous input on backspace if current input is empty
        if (e.nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
            inputRefs[index - 1].current.focus();
        }
    };

    async function handleVerifyOtp() {
        const otpString = otp.join('');
        if (otpString.length !== 4) {
            showToast('error', 'Please enter a valid 4-digit OTP', 'error');
            return;
        }

        const payload = {
            mobile,
            otp: otpString,
            deviceId,
            fcmToken: fcmToken
        }
        console.log('payload', payload)
        try {
            const response = await dispatch(verifyOtp(payload))?.unwrap();
            if (response?.success) {
                if (response?.user?.isFirstUser) {
                    showToast('success', 'Please complete your profile');
                } else {
                    showToast('success', response?.message);
                }
                dispatch(setProfile(response?.user));
            }
        } catch (error) {
            showToast('error', error);
        }
    }

    async function getDeviceInfo() {
        const deviceId = await getDeviceData()
        setDeviceId(deviceId?.uniqueId)
    }

    async function getFirebaeToken() {
        const fcmToken = await getFcmToken()
        setFcmToken(fcmToken)
    }

    const [keyboardOffset, setKeyboardOffset] = useState(0)
    useEffect(() => {
        getDeviceInfo();
        getFirebaeToken();
        const showSub = Keyboard.addListener('keyboardDidShow', () => {
            if (scrollRef.current) {
                setTimeout(() => {
                    scrollRef.current?.scrollToEnd({ animated: true });
                }, 50);
            }
            setKeyboardOffset(0)
        });

        const hideSub = Keyboard.addListener('keyboardDidHide', () =>
            setKeyboardOffset(-(SIZES.HEIGHT * 0.1))
        )

        return () => {
            showSub.remove();
            hideSub.remove();
        }
    }, [])

    return (
        <MainView>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.container}
                keyboardVerticalOffset={keyboardOffset}
            >
                <ScrollView
                    ref={scrollRef}
                    contentContainerStyle={styles.scrollContainer}
                    bounces={false}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Logo Section */}
                    <View style={styles.logoWrapper}>
                        <Image
                            source={IMAGES.LOGO}
                            style={styles.logo}
                            resizeMode="cover"
                        />
                    </View>

                    {/* OTP Form Container */}
                    <View style={styles.formContainer}>
                        <Text style={styles.title}>Verify Mobile Number</Text>
                        <Text style={styles.subtitle}>We have sent a code to your number {mobile}</Text>

                        {/* OTP Input Row */}
                        <View style={styles.otpContainer}>
                            {otp.map((digit, index) => (
                                <TextInput
                                    key={index}
                                    ref={inputRefs[index]}
                                    style={styles.otpInput}
                                    value={digit}
                                    onChangeText={(text) => handleOtpChange(text, index)}
                                    onKeyPress={(e) => handleKeyPress(e, index)}
                                    keyboardType="numeric"
                                    maxLength={1}
                                    placeholder="0"
                                    placeholderTextColor={COLORS.GREY || "#8F98B2"}
                                />
                            ))}
                        </View>

                        {/* Submit Button */}
                        <PrimaryButton
                            title="Submit Now"
                            onPress={handleVerifyOtp}
                            loading={loading}
                        />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </MainView>
    );
};

export default OtpScreen;

const createStyles = (safeAreaInsets) => StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContainer: {
        flexGrow: 1,
    },
    logoWrapper: {
        height: SIZES.HEIGHT * 0.35,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logo: {
        width: '80%',
        height: '80%',
        marginTop: RF(20)
    },
    formContainer: {
        flex: 1,
        backgroundColor: COLORS.WHITE,
        borderTopLeftRadius: RF(24),
        borderTopRightRadius: RF(24),
        paddingHorizontal: RF(25),
        paddingTop: RF(28),
        paddingBottom: safeAreaInsets.bottom + RF(20),
        shadowColor: COLORS.PRIMARY,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 8,
    },
    title: {
        color: COLORS.PRIMARY_DARK,
        fontSize: RF(22),
        fontFamily: FONTS.BOLD,
    },
    subtitle: {
        color: COLORS.TEXT_SECONDARY,
        fontSize: RF(13),
        fontFamily: FONTS.REGULAR,
        marginBottom: RF(30),
        marginTop: RF(6),
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: RF(40),
    },
    otpInput: {
        width: RF(65),
        height: RF(65),
        backgroundColor: COLORS.SURFACE_LIGHT,
        borderRadius: RF(12),
        borderWidth: 1.5,
        borderColor: COLORS.PRIMARY_LIGHT,
        color: COLORS.PRIMARY_DARK,
        fontSize: RF(24),
        fontFamily: FONTS.BOLD || 'System',
        textAlign: 'center',
    },
    buttonText: {
        color: COLORS.BLACK,
        fontSize: RF(18),
        fontFamily: FONTS.MEDIUM,
    },
});