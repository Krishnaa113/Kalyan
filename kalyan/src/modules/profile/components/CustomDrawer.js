import { BarChart2, Edit2, FileText, Globe, History, Info, Landmark, LogOut, ShieldCheck, Star, Trophy } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { getImageUrl } from '../../../shared/config/env';
import { useDispatch, useSelector } from 'react-redux';
import { COLORS, FONTS, RF } from '../../../shared/constant';
import { getDeviceData } from '../../../shared/services/deviceInfo/deviceInfo';
import { openBrowser } from '../../../shared/utils/linkingUtils';
import { logoutUser } from '../../auth/store/authSlice';

const CustomDrawer = (props) => {

    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.profile);
    const { data: companyData } = useSelector(state => state.company);
    console.log('companyData for drawer', companyData);

    const [deviceId, setDeviceId] = useState('');


    const menuItems = [
        // { label: 'How to Play', icon: Info, route: 'HowToPlay' },
        { label: 'Bank Details', icon: Landmark, route: 'Bank' },
        // { label: 'Company trust profile', icon: Star, route: 'CompanyDetails' },
        { label: 'Transaction History', icon: History, route: 'TransactionHistory' },
        { label: 'Chart', icon: BarChart2, route: 'Chart' },
        { label: 'About Us', icon: Info, route: 'Support', params: { title: 'About Us', contentKey: 'aboutUs' } },
        { label: 'Terms & Conditions', icon: FileText, route: 'Support', params: { title: 'Terms & Conditions', contentKey: 'termsCondition' } },
        { label: 'Privacy Policy', icon: ShieldCheck, route: 'Support', params: { title: 'Privacy Policy', contentKey: 'privacyPolicy' } },
        { label: 'website', icon: Globe, route: 'Website' },
        { label: 'Sign out', icon: LogOut, action: 'logout' },
    ];

    const handleAction = (item) => {
        console.log('Drawer handleAction:', item.label, item.route, item.params);
        props.navigation.closeDrawer();
        if (item.action === 'logout') {
            dispatch(logoutUser({ deviceId }));
        } else if (item.route === 'Website') {
            openBrowser(companyData?.webUrl);
        } else if (item.route) {
            props.navigation.navigate(item.route, item.params);
        }
    };



    async function getDeviceInfo() {
        const deviceId = await getDeviceData()
        setDeviceId(deviceId?.uniqueId)
    }

    useEffect(() => {
        getDeviceInfo()
    }, [])

    return (
        <View style={styles.container}>
            {/* Profile Header Section */}
            <LinearGradient
                colors={[COLORS.GRADIENT_START, COLORS.GRADIENT_END]}
                style={styles.header}
            >
                <TouchableOpacity
                    style={styles.avatarWrapper}
                    onPress={() => props.navigation.navigate('Profile')}
                    activeOpacity={0.8}
                >
                    <View style={styles.avatarBorder}>
                        <Image
                            source={{ uri: getImageUrl(user?.image) }}
                            style={styles.avatarImage}
                        />
                        <TouchableOpacity style={styles.editButton} activeOpacity={0.8}>
                            <Edit2 size={RF(12)} color={COLORS.BLACK} fill={COLORS.PRIMARY} />
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>

                <Text numberOfLines={1} style={styles.userName}>{user?.name}</Text>
                <Text numberOfLines={1} style={styles.userEmail}>{user?.email}</Text>

                <View style={styles.progressContainer}>
                    <Text style={styles.progressText}>60% profile completed</Text>
                    <View style={styles.progressBarBg}>
                        <View style={[styles.progressBarFill, { width: '60%' }]} />
                    </View>
                </View>
            </LinearGradient>

            {/* Menu Items List */}
            <ScrollView showsVerticalScrollIndicator={false} style={styles.menuScroll}>
                {menuItems.map((item, index) => (
                    <TouchableOpacity
                        key={index}
                        style={styles.menuItem}
                        onPress={() => handleAction(item)}
                        activeOpacity={0.7}
                    >
                        <item.icon size={RF(22)} color={COLORS.PRIMARY} style={styles.menuIcon} />
                        <Text style={styles.menuLabel}>{item.label}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
};

export default CustomDrawer;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.BACKGROUND,
    },
    header: {
        paddingTop: RF(50),
        paddingBottom: RF(20),
        alignItems: 'center',
        paddingHorizontal: RF(20),
    },
    avatarWrapper: {
        marginBottom: RF(15),
    },
    avatarBorder: {
        width: RF(140),
        height: RF(140),
        borderRadius: RF(70),
        borderWidth: 3,
        borderColor: COLORS.WHITE,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 5,
        position: 'relative',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
        borderRadius: RF(65),
    },
    editButton: {
        position: 'absolute',
        bottom: 5,
        right: 10,
        backgroundColor: COLORS.GREEN,
        width: RF(30),
        height: RF(30),
        borderRadius: RF(15),
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.WHITE,
    },
    userName: {
        color: COLORS.WHITE,
        fontSize: RF(22),
        fontFamily: FONTS.MEDIUM,
        marginBottom: RF(4),
    },
    userEmail: {
        color: COLORS.GREY,
        fontSize: RF(14),
        fontFamily: FONTS.REGULAR,
        marginBottom: RF(20),
    },
    progressContainer: {
        width: '100%',
        alignItems: 'center',
    },
    progressText: {
        color: COLORS.WHITE,
        fontSize: RF(13),
        fontFamily: FONTS.MEDIUM,
        marginBottom: RF(8),
    },
    progressBarBg: {
        width: '100%',
        height: RF(6),
        backgroundColor: 'rgba(255,255,255,0.25)',
        borderRadius: RF(3),
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: COLORS.GREEN_LIGHT,
        borderRadius: RF(3),
    },
    menuScroll: {
        flex: 1,
        paddingTop: RF(20),
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: RF(15),
        paddingHorizontal: RF(25),
        borderBottomWidth: 1,
        borderBottomColor: COLORS.GREY_LIGHT,
        backgroundColor: COLORS.WHITE,
        marginHorizontal: RF(12),
        marginBottom: RF(6),
        borderRadius: RF(12),
    },
    menuIcon: {
        marginRight: RF(15),
    },
    menuLabel: {
        color: COLORS.TEXT_PRIMARY,
        fontSize: RF(16),
        fontFamily: FONTS.MEDIUM,
    },
});
