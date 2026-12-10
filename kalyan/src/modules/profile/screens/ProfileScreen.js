import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, KeyboardAvoidingView, Platform, Keyboard } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import MainView from '../../../shared/components/layout/MainView';
import CustomHeader from '../../../shared/components/layout/CustomHeader';
import { COLORS, FONTS, RF, SIZES } from '../../../shared/constant';
import PrimaryButton from '../../../shared/components/button/PrimaryButton';

// Profile Module Components
import ProfileAvatar from '../components/ProfileAvatar';
import ProfileDetailItem from '../components/ProfileDetailItem';
import { updateUserProfile } from '../store/profileSlice';
import { useToast } from '../../../shared/context/ToastContext';
import ImagePickerService from '../../../shared/services/mediapicker/imagePickerService';
import { objectToFormData } from '../utils/profileUtils';
import { getImageUrl } from '../../../shared/config/env';

const ProfileScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.profile);

    const safeAreaInsets = useSafeAreaInsets();
    const { showToast } = useToast();

    const initState = {
        image: getImageUrl(user?.image) || '',
        name: user?.name || '',
        email: user?.email || '',
        disable: user?.disable || false,
    }
    const [formData, setFormData] = useState(initState);
    const [errors, setErrors] = useState({});

    const handleChange = (key, value) => {
        setFormData(prev => ({ ...prev, [key]: value }))
    }

    async function handleImageSelect() {
        const image = await ImagePickerService.pickImageFromGallery();
        if (image) {
            setFormData(prev => ({ ...prev, image }));
        }
    }

    function validateForm() {
        let errorObj = {}
        if (!formData.name.trim()) errorObj.name = 'Name is required'
        const email = formData.email.trim()
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errorObj.email = 'Please enter a valid email'
        }

        setErrors(errorObj)
        return Object.keys(errorObj).length === 0
    }

    async function handleSubmit() {
        if (!validateForm()) {
            showToast('error', 'Please fill all the required fields');
            return;
        }

        // Trim name and email to remove extra spaces
        const trimmedData = {
            ...formData,
            name: formData.name.trim(),
            email: formData.email.trim(),
        };

        // Filter out unchanged keys
        const updatedPayload = {};
        let isChanged = false;

        Object.keys(trimmedData).forEach(key => {
            if (trimmedData[key] !== initState[key]) {
                updatedPayload[key] = trimmedData[key];
                isChanged = true;
            }
        });

        if (!isChanged) {
            showToast('info', 'No changes made');
            return;
        }

        // Convert only updated keys to FormData for file upload
        const data = objectToFormData(updatedPayload);

        console.log('--- Before Calling API (Updated Data) ---', updatedPayload);
        console.log('--- Before Calling API (FormData) ---', data);

        try {
            const response = await dispatch(updateUserProfile(data)).unwrap();
            console.log('--- After Calling API (Response) ---', response);
            if (response?.success) {
                showToast('success', response?.message);
                navigation?.popToTop();
            }
        } catch (error) {
            console.log('--- After Calling API (Error) ---', error);
            showToast('error', error);
        }
    }


    const [keyboardOffset, setKeyboardOffset] = useState(0)
    useEffect(() => {
        const showSub = Keyboard.addListener('keyboardDidShow', () => {
            setKeyboardOffset(0)
        })
        const hideSub = Keyboard.addListener('keyboardDidHide', () =>
            setKeyboardOffset(-(SIZES.HEIGHT * 0.1))
        )
        return () => {
            showSub.remove();
            hideSub.remove();
        }
    }, [])

    return (
        <MainView topSafe={true}>
            <CustomHeader title="Account" />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.container}
                keyboardVerticalOffset={keyboardOffset}
            >
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={[styles.scrollContent, { paddingBottom: safeAreaInsets.bottom + RF(20) }]}
                    keyboardShouldPersistTaps="handled"
                >

                    {/* Avatar Section */}
                    <ProfileAvatar uri={formData.image} onPress={handleImageSelect} />

                    {/* Profile Details Header */}
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Profile Details</Text>
                    </View>

                    {/* Details Form */}
                    <View style={styles.formContainer}>
                        <ProfileDetailItem
                            label="Name"
                            placeholder="Enter your name"
                            value={formData.name}
                            editable={true}
                            onChangeText={(text) => handleChange('name', text)}
                            error={errors.name}
                        />
                        <ProfileDetailItem
                            label="Email Address (Optional)"
                            placeholder="Enter your email"
                            value={formData.email}
                            editable={true}
                            onChangeText={(text) => handleChange('email', text)}
                            error={errors.email}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </View>

                    {/* Submit Button */}
                    <PrimaryButton
                        title="Submit"
                        loading={loading}
                        onPress={handleSubmit}
                        containerStyle={styles.submitContainer}
                    />

                </ScrollView>
            </KeyboardAvoidingView>
        </MainView>
    );
};

export default ProfileScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        backgroundColor: COLORS.BACKGROUND,
        paddingHorizontal: RF(20),
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: RF(30),
    },
    sectionTitle: {
        color: COLORS.PRIMARY_DARK,
        fontSize: RF(20),
        fontFamily: FONTS.BOLD,
    },
    formContainer: {
        width: '100%',
    },
    submitContainer: {
        marginTop: RF(10),
    },
});