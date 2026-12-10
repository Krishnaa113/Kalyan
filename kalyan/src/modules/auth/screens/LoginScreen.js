import { useEffect, useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View, Keyboard } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

import PrimaryButton from '../../../shared/components/button/PrimaryButton';
import MainView from '../../../shared/components/layout/MainView';
import { COLORS, FONTS, IMAGES, SIZES } from '../../../shared/constant';
import { useToast } from '../../../shared/context/ToastContext';
import { getPhoneNumberFromHint } from '../../../shared/services/phone/phoneNumberHintService';
import { RF } from '../../../shared/utils/responsiveFont';
import { loginUser } from '../store/authSlice';

const LoginScreen = ({ navigation }) => {

    const dispatch = useDispatch();
    const { loading } = useSelector((state) => state.auth);

    const safeAreaInsets = useSafeAreaInsets();
    const styles = createStyles(safeAreaInsets);

    const scrollRef = useRef(null);
    const { showToast } = useToast();
    const [mobile, setMobile] = useState('');

    async function handleSendOtp() {
        if (mobile.length !== 10) {
            showToast('error', 'Please enter a valid 10-digit mobile number', 'error');
            return;
        }
        try {
            const response = await dispatch(loginUser({ mobile }))?.unwrap();
            if (response?.success) {
                showToast('success', response?.message + ' ' + response?.data?.otp);
                navigation.navigate('Otp', { mobile, otp: response?.data?.otp });
            }
        } catch (error) {
            showToast('error', error);
        }
    }

    const getPhoneNumberHint = async () => {
        try {
            const phoneNumberHint = await getPhoneNumberFromHint();
            if (phoneNumberHint?.success) {
                setMobile(phoneNumberHint?.phoneNumber);
            }
        } catch (error) {
            console.log('Error getting phone number hint:', error);
        }
    };

    const [keyboardOffset, setKeyboardOffset] = useState(0)
    useEffect(() => {
        getPhoneNumberHint();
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
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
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

                    {/* Login Form Container */}
                    <View style={styles.formContainer}>
                        <Text style={styles.title}>Login/Register</Text>
                        <Text style={styles.subtitle}>Enter your mobile number</Text>

                        {/* Input Field */}
                        <View style={styles.inputWrapper}>
                            <Text style={styles.countryCode}>+91-</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="0000000000"
                                placeholderTextColor={COLORS.GREY || "#8F98B2"}
                                keyboardType="numeric"
                                maxLength={10}
                                value={mobile}
                                onChangeText={(text) => {
                                    setMobile(text.replace(/[^0-9]/g, ''));
                                }}
                            />
                        </View>

                        {/* Next Button */}
                        <PrimaryButton
                            title="Next"
                            onPress={handleSendOtp}
                            loading={loading}
                        />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </MainView>
    );
};

export default LoginScreen;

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
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.SURFACE_LIGHT,
        height: RF(60),
        borderRadius: RF(30),
        paddingHorizontal: RF(20),
        borderWidth: 1.5,
        borderColor: COLORS.PRIMARY_LIGHT,
        marginBottom: RF(40),
    },
    countryCode: {
        color: COLORS.PRIMARY,
        fontSize: RF(16),
        fontFamily: FONTS.BOLD,
    },
    input: {
        flex: 1,
        color: COLORS.TEXT_PRIMARY,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
        marginLeft: RF(5),
    },
    buttonText: {
        color: COLORS.BLACK,
        fontSize: RF(18),
        fontFamily: FONTS.MEDIUM,
    },
});
