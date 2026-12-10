import { BottomSheetModalProvider } from '@gorhom/bottom-sheet'
import { NavigationContainer } from '@react-navigation/native'
import { useEffect, useState } from 'react'
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native'
import RNBootSplash from 'react-native-bootsplash'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { useDispatch, useSelector } from 'react-redux'
import { COLORS, FONTS, RF } from '../shared/constant'
import { openWhatsApp } from '../shared/utils/linkingUtils'

import AuthNavigator from '../navigation/AuthNavigator'
import MainNavigator from '../navigation/MainNavigator'
import CustomToast from '../shared/components/toast/CustomToast'
import { checkAppUpdate } from '../shared/services/inappupdate/appUpdate'
import { companyData } from '../store/slices/companySlice'
import ProfileScreen from '../modules/profile/screens/ProfileScreen'
import CompleteProfileScreen from '../modules/profile/screens/CompleteProfileScreen'

const Navigator = () => {

    const dispatch = useDispatch()
    const { isAuthenticated } = useSelector(state => state.auth)
    const { data } = useSelector(state => state.company)
    const { user } = useSelector(state => state.profile)
    // console.log('User profile data', user)

    const loadingState = { company: false }
    const [loading, setLoading] = useState(loadingState)
    function handleLoading(name, value) {
        setLoading({ ...loading, [name]: value })
    }

    const [showUpdateModal, setShowUpdateModal] = useState(false)

    async function fetchData() {
        // if (!isOnline) return
        try {
            handleLoading('company', true)
            const response = await dispatch(companyData()).unwrap()
            const UPDATE_CONDITION = response?.updates?.isForceUpdate ? "FORCED" : "FLEXIBLE"
            if (!__DEV__) {
                handleAppUpdate(UPDATE_CONDITION)
            }
        } catch (error) {
            console.log('Error fetching company data : ', error)
            // showToast("error", error)
        } finally {
            handleLoading('company', false)
        }
    }

    async function handleAppUpdate(UPDATE_CONDITION) {
        const result = await checkAppUpdate(UPDATE_CONDITION)
        if (result?.shouldUpdate && result?.type === 'FORCED') {
            setShowUpdateModal(true)
        }
    }

    useEffect(() => {
        fetchData()
        RNBootSplash.hide();
    }, []);

    const whatsappSupport = data?.contact?.whatsapp || data?.whatsappNo || '';

    if (data?.maintenance?.enabled) {
        return (
            <GestureHandlerRootView style={{ flex: 1 }}>
                <View style={styles.maintenanceContainer}>
                    <View style={styles.maintenanceCard}>
                        <Text style={styles.maintenanceBadge}>MAINTENANCE MODE</Text>
                        <Text style={styles.maintenanceTitle}>{data?.name || 'App Maintenance'}</Text>
                        <Text style={styles.maintenanceMessage}>
                            {data?.maintenance?.message || 'We are performing scheduled maintenance. Please check back shortly.'}
                        </Text>
                        <TouchableOpacity
                            style={styles.maintenanceButton}
                            onPress={fetchData}
                            activeOpacity={0.85}
                        >
                            <Text style={styles.maintenanceButtonText}>
                                {loading.company ? 'Checking...' : 'Retry Connection'}
                            </Text>
                        </TouchableOpacity>
                        {Boolean(whatsappSupport) && (
                            <TouchableOpacity
                                style={styles.supportButton}
                                onPress={() => openWhatsApp(whatsappSupport)}
                                activeOpacity={0.85}
                            >
                                <Text style={styles.supportButtonText}>Contact Support</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </GestureHandlerRootView>
        )
    }

    return (
        <GestureHandlerRootView>
            <BottomSheetModalProvider>
                <NavigationContainer>
                    <CustomToast />
                    {isAuthenticated && user
                        ? user?.isFirstUser ? <CompleteProfileScreen /> : <MainNavigator />
                        : <AuthNavigator />}
                </NavigationContainer>
            </BottomSheetModalProvider>
        </GestureHandlerRootView>
    )
}

export default Navigator

const styles = StyleSheet.create({
    maintenanceContainer: {
        flex: 1,
        backgroundColor: COLORS.BACKGROUND,
        justifyContent: 'center',
        alignItems: 'center',
        padding: RF(24),
    },
    maintenanceCard: {
        width: '100%',
        backgroundColor: COLORS.WHITE,
        borderRadius: RF(20),
        padding: RF(24),
        alignItems: 'center',
        elevation: 6,
    },
    maintenanceBadge: {
        backgroundColor: '#FEF3C7',
        color: '#B45309',
        fontFamily: FONTS.BOLD,
        fontSize: RF(11),
        paddingHorizontal: RF(12),
        paddingVertical: RF(4),
        borderRadius: RF(12),
        marginBottom: RF(12),
    },
    maintenanceTitle: {
        fontFamily: FONTS.BOLD,
        fontSize: RF(20),
        color: COLORS.PRIMARY_DARK,
        marginBottom: RF(10),
        textAlign: 'center',
    },
    maintenanceMessage: {
        fontFamily: FONTS.REGULAR,
        fontSize: RF(14),
        color: COLORS.TEXT_SECONDARY,
        textAlign: 'center',
        lineHeight: RF(22),
        marginBottom: RF(22),
    },
    maintenanceButton: {
        width: '100%',
        backgroundColor: COLORS.PRIMARY,
        paddingVertical: RF(14),
        borderRadius: RF(12),
        alignItems: 'center',
    },
    maintenanceButtonText: {
        color: COLORS.WHITE,
        fontFamily: FONTS.BOLD,
        fontSize: RF(15),
    },
    supportButton: {
        width: '100%',
        marginTop: RF(10),
        paddingVertical: RF(12),
        borderRadius: RF(12),
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.PRIMARY,
    },
    supportButtonText: {
        color: COLORS.PRIMARY,
        fontFamily: FONTS.MEDIUM,
        fontSize: RF(14),
    },
})