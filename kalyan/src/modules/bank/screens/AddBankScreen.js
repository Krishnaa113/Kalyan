import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    ScrollView,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import MainView from '../../../shared/components/layout/MainView';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import PrimaryButton from '../../../shared/components/button/PrimaryButton';
import { addBankAccount } from '../store/bankSlice';
import { useToast } from '../../../shared/context/ToastContext';

const AddBankScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const insets = useSafeAreaInsets();
    const { showToast } = useToast();
    const { loading } = useSelector((state) => state.bank);

    const [type, setType] = useState('UPI'); // 'UPI' or 'MOBILE'

    const initialState = {
        upiId: '',
        mobileNumber: '',
    };

    const [form, setForm] = useState(initialState);
    const [errors, setErrors] = useState({});

    const handleChangeForm = (name, value) => {
        setForm((prev) => ({ ...prev, [name]: value }));
        if (value) {
            setErrors((prev) => ({ ...prev, [name]: null }));
        }
    };

    const validateForm = () => {
        let errorObj = {};
        if (type === 'UPI') {
            if (!form.upiId.trim()) {
                errorObj.upiId = 'UPI ID is required';
            } else if (!form.upiId.includes('@')) {
                errorObj.upiId = 'Enter a valid UPI ID (e.g. name@upi)';
            }
        } else {
            if (!form.mobileNumber.trim()) {
                errorObj.mobileNumber = 'Mobile number is required';
            } else if (form.mobileNumber.length !== 10 || !/^\d{10}$/.test(form.mobileNumber)) {
                errorObj.mobileNumber = 'Enter a valid 10-digit mobile number';
            }
        }

        setErrors(errorObj);
        return Object.keys(errorObj).length === 0;
    };

    const handleAddBank = async () => {
        if (!validateForm()) return;

        let body = {
            type,
            ...(type === 'UPI' ? {
                upiId: form.upiId.trim(),
            } : {
                mobileNumber: form.mobileNumber.trim(),
            })
        };

        try {
            const response = await dispatch(addBankAccount(body)).unwrap();
            showToast('success', response?.message || 'Details added successfully');
            navigation.goBack();
        } catch (error) {
            showToast('error', error || 'Failed to add details');
        }
    };

    const renderInput = (label, key, placeholder, keyboardType = 'default', required = false) => (
        <View style={styles.inputContainer}>
            <Text style={styles.label}>
                {label} {required && <Text style={{ color: COLORS.RED || 'red' }}>*</Text>}
            </Text>
            <View style={[styles.inputWrapper, errors[key] && styles.inputError]}>
                <TextInput
                    style={styles.input}
                    placeholder={placeholder}
                    placeholderTextColor={COLORS.GREY || '#8F98B2'}
                    value={form[key]}
                    onChangeText={(text) => handleChangeForm(key, text)}
                    keyboardType={keyboardType}
                    maxLength={key === 'mobileNumber' ? 10 : undefined}
                />
            </View>
            {errors[key] && <Text style={styles.errorText}>{errors[key]}</Text>}
        </View>
    );

    return (
        <MainView topSafe={true}>
            <CustomHeader title="Add Details" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    <Text style={styles.title}>Account Type</Text>
                    <View style={styles.typeContainer}>
                        <TouchableOpacity
                            style={[styles.typeButton, type === 'UPI' && styles.typeButtonActive]}
                            onPress={() => {
                                setType('UPI');
                                setErrors({});
                            }}
                        >
                            <Text style={[styles.typeText, type === 'UPI' && styles.typeTextActive]}>UPI ID</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.typeButton, type === 'MOBILE' && styles.typeButtonActive]}
                            onPress={() => {
                                setType('MOBILE');
                                setErrors({});
                            }}
                        >
                            <Text style={[styles.typeText, type === 'MOBILE' && styles.typeTextActive]}>Mobile Number</Text>
                        </TouchableOpacity>
                    </View>

                    {type === 'UPI' ? (
                        <>
                            {renderInput('UPI ID', 'upiId', 'example@upi', 'default', true)}
                        </>
                    ) : (
                        <>
                            {renderInput('Mobile Number', 'mobileNumber', 'Enter 10-digit number', 'phone-pad', true)}
                        </>
                    )}

                    <PrimaryButton
                        title={`Add ${type === 'UPI' ? 'UPI' : 'Mobile'}`}
                        onPress={handleAddBank}
                        loading={loading}
                        containerStyle={styles.submitBtn}
                    />
                </ScrollView>
            </KeyboardAvoidingView>
        </MainView>
    );
};

export default AddBankScreen;

const styles = StyleSheet.create({
    scrollContent: {
        padding: RF(20),
        paddingBottom: RF(40),
    },
    title: {
        color: COLORS.BLACK,
        fontSize: RF(18),
        fontFamily: FONTS.MEDIUM,
        marginBottom: RF(15),
    },
    typeContainer: {
        flexDirection: 'row',
        gap: RF(15),
        marginBottom: RF(30),
    },
    typeButton: {
        flex: 1,
        height: RF(45),
        borderRadius: RF(10),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.SURFACE,
    },
    typeButtonActive: {
        borderColor: COLORS.BLACK,
        backgroundColor: COLORS.BACKGROUND,
    },
    typeText: {
        color: COLORS.SECONDARY,
        fontSize: RF(14),
        fontFamily: FONTS.MEDIUM,
    },
    typeTextActive: {
        color: COLORS.BLACK,
        fontFamily: FONTS.BOLD,
    },
    inputContainer: {
        marginBottom: RF(20),
    },
    label: {
        color: COLORS.BLACK,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        marginBottom: RF(8),
    },
    inputWrapper: {
        backgroundColor: COLORS.BACKGROUND,
        height: RF(55),
        borderRadius: RF(12),
        paddingHorizontal: RF(15),
        borderWidth: 1,
        borderColor: COLORS.GREY_LIGHT,
    },
    inputError: {
        borderColor: COLORS.RED,
    },
    errorText: {
        color: COLORS.RED,
        fontSize: RF(12),
        fontFamily: FONTS.REGULAR,
        marginTop: RF(5),
    },
    input: {
        flex: 1,
        color: COLORS.BLACK,
        fontSize: RF(15),
        fontFamily: FONTS.MEDIUM,
    },
    submitBtn: {
        marginTop: RF(20),
    },
});
