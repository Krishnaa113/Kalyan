import { ChevronLeft } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';

import { COLORS, FONTS, TYPOGRAPHY } from '../../constant';
import { RF } from '../../utils/responsiveFont';

const CustomHeader = ({ title }) => {
    const navigation = useNavigation();
    const noBackButton = ['Home', 'Complete Profile'];
    const canGoBack = navigation.canGoBack();
    const showBackButton = !noBackButton.includes(title) && canGoBack;

    const handleBackPress = () => {
        if (navigation.canGoBack()) {
            navigation.goBack();
            return;
        }
        navigation.navigate('BottomTab');
    };

    return (
        <LinearGradient
            colors={[COLORS.GRADIENT_START, COLORS.GRADIENT_END]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.container}
        >
            {showBackButton ? (
                <Pressable onPress={handleBackPress} style={styles.backButton}>
                    <ChevronLeft size={RF(25)} color={COLORS.WHITE} />
                </Pressable>
            ) : null}
            <Text style={styles.title}>{title}</Text>
        </LinearGradient>
    );
};

export default CustomHeader;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: RF(10),
        paddingVertical: RF(12),
    },
    backButton: {
        width: RF(36),
        height: RF(36),
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: RF(18),
        backgroundColor: 'rgba(255,255,255,0.15)',
    },
    title: {
        color: COLORS.WHITE,
        fontFamily: FONTS.BOLD,
        fontSize: TYPOGRAPHY.h4,
        marginLeft: RF(8),
    },
});
