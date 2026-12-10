import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Trophy, ClipboardList, Headphones, FileText } from 'lucide-react-native';
import { Platform, StyleSheet, View, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import HomeScreen from '../modules/home/screens/HomeScreen';
import MyMatchesScreen from '../modules/matches/screens/MyMatchesScreen';
import CompanyDetailsScreen from '../modules/companyDetails/screens/CompanyDetailsScreen';
import SupportScreen from '../modules/common/screens/SupportScreen';
import { COLORS, FONTS, RF } from '../shared/constant';

const TabNavigator = () => {
    const Tab = createBottomTabNavigator();
    const insets = useSafeAreaInsets();
    return (
        <Tab.Navigator initialRouteName='Home' screenOptions={{
            headerShown: false,
            tabBarStyle: {
                backgroundColor: COLORS.WHITE,
                borderTopWidth: 0,
                elevation: 12,
                shadowColor: COLORS.PRIMARY,
                shadowOffset: { width: 0, height: -2 },
                shadowOpacity: 0.1,
                shadowRadius: 8,
                height: Platform.OS === 'ios' ? RF(65) + insets.bottom : RF(65) + insets.bottom,
                paddingTop: RF(5),
                paddingBottom: Platform.OS === 'ios' ? insets.bottom : RF(8),
            },
            tabBarActiveTintColor: COLORS.PRIMARY,
            tabBarInactiveTintColor: COLORS.TEXT_TERTIARY,
            tabBarLabelStyle: {
                fontSize: RF(10),
                fontFamily: FONTS.MEDIUM,
                marginTop: RF(2),
            },
        }}>
            <Tab.Screen
                name="MyBids"
                component={MyMatchesScreen}
                options={{
                    tabBarIcon: ({ color }) => <ClipboardList color={color} size={RF(22)} />,
                    tabBarLabel: "My Bids",
                }}
            />
            <Tab.Screen
                name="WinHistory"
                component={MyMatchesScreen}
                initialParams={{ defaultFilter: 'WIN' }}
                options={{
                    tabBarIcon: ({ color }) => <Trophy color={color} size={RF(22)} />,
                    tabBarLabel: "Win History",
                }}
            />
            <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{
                    tabBarButton: (props) => (
                        <TouchableOpacity
                            {...props}
                            style={styles.customHomeTab}
                            activeOpacity={0.8}
                        >
                            <LinearGradient
                                colors={[COLORS.GRADIENT_START, COLORS.GRADIENT_END]}
                                style={styles.homeTabCircle}
                            >
                                <Home color={COLORS.WHITE} size={RF(26)} />
                            </LinearGradient>
                        </TouchableOpacity>
                    ),
                    tabBarLabel: "",
                }}
            />
            <Tab.Screen
                name="RateList"
                component={CompanyDetailsScreen}
                options={{
                    tabBarIcon: ({ color }) => <FileText color={color} size={RF(22)} />,
                    tabBarLabel: "Rate List",
                }}
            />
            <Tab.Screen
                name="Support"
                component={SupportScreen}
                options={{
                    tabBarIcon: ({ color }) => <Headphones color={color} size={RF(22)} />,
                    tabBarLabel: "Support",
                }}
            />
        </Tab.Navigator>
    );
};

export default TabNavigator;

const styles = StyleSheet.create({
    customHomeTab: {
        top: -RF(18),
        justifyContent: 'center',
        alignItems: 'center',
        width: RF(70),
    },
    homeTabCircle: {
        width: RF(56),
        height: RF(56),
        borderRadius: RF(28),
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: COLORS.PRIMARY,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 6,
        borderWidth: 4,
        borderColor: COLORS.WHITE,
    },
});
