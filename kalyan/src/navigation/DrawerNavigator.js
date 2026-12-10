import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import TabNavigator from './TabNavigator';
import CustomDrawer from '../modules/profile/components/CustomDrawer';
import { Dimensions } from 'react-native';

const Drawer = createDrawerNavigator();
const { width } = Dimensions.get('window');

const DrawerNavigator = () => {
    return (
        <Drawer.Navigator
            drawerContent={(props) => <CustomDrawer {...props} />}
            screenOptions={{
                headerShown: false,
                drawerStyle: {
                    width: width * 0.7,
                },
                drawerType: 'front', // Sits on top of the screen content
                swipeEnabled: false, // User said "it will be only opended from here click on avatar"
            }}
        >
            <Drawer.Screen name="Tabs" component={TabNavigator} />
        </Drawer.Navigator>
    );
};

export default DrawerNavigator;
