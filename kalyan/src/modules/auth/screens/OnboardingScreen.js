import { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PrimaryButton from '../../../shared/components/button/PrimaryButton';
import MainView from '../../../shared/components/layout/MainView';
import { COLORS, FONTS, IMAGES, SIZES } from '../../../shared/constant';
import notificationPermission from '../../../shared/services/permissions/notificationPermission';
import { RF } from '../../../shared/utils/responsiveFont';

const OnboardingScreen = ({ navigation }) => {

    const safeAreaInsets = useSafeAreaInsets()
    const styles = createStyles(safeAreaInsets)

    useEffect(() => {
        requestPermission()
    }, [])

    const requestPermission = async () => {
        const permission = await notificationPermission()
        console.log('permission', permission)
    }

    return (
        <MainView>
            <View style={styles.container}>
                <View style={styles.content}>
                    {/* Top Logo Section */}
                    <View style={styles.logoContainer}>
                        <Image
                            source={IMAGES.LOGO}
                            style={styles.logo}
                            resizeMode="cover"
                        />
                    </View>

                    {/* Middle Seals/Badges Section */}
                    <View style={styles.sealsWrapper}>
                        <View style={styles.mainSealContainer}>
                            <Image
                                source={IMAGES.BESTGAME}
                                style={styles.mainSeal}
                                resizeMode="contain"
                            />
                        </View>
                        <View style={styles.bottomSealsRow}>
                            <Image
                                source={IMAGES.LEGAL}
                                style={styles.smallSeal}
                                resizeMode="contain"
                            />
                            <Image
                                source={IMAGES.SECURE}
                                style={styles.smallSeal}
                                resizeMode="contain"
                            />
                        </View>
                    </View>

                    {/* Bottom Button Section */}
                    <View style={styles.buttonContainer}>
                        <PrimaryButton
                            title="Start Now"
                            onPress={() => navigation.navigate('Login')}
                        />
                    </View>
                </View>
            </View>
        </MainView>
    );
};

export default OnboardingScreen;

const createStyles = safeAreaInsets => StyleSheet.create({
    container: {
        flex: 1,
        paddingBottom: safeAreaInsets.bottom,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        paddingVertical: RF(20),
        paddingHorizontal: RF(20),
    },
    logoContainer: {
        marginTop: RF(60), // Pushed logo further down from top
        width: SIZES.WIDTH * 0.9,
        height: SIZES.WIDTH * 0.6,
    },
    logo: {
        width: '100%',
        height: '100%'
    },
    sealsWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: RF(50),
    },
    mainSealContainer: {
        zIndex: 1,
    },
    mainSeal: {
        width: RF(100),
        height: RF(100),
    },
    bottomSealsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: RF(80),
        marginTop: RF(-20)
    },
    smallSeal: {
        width: RF(80),
        height: RF(80),
    },
    buttonContainer: {
        width: '100%',
    },
    buttonText: {
        color: COLORS.BLACK,
        fontSize: RF(18),
        fontFamily: FONTS.MEDIUM,
    },
});
