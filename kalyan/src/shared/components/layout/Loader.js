import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { COLORS } from '../../constant';

const Loader = ({ size = 'large', color = COLORS.PRIMARY, style }) => {
    return (
        <View style={[styles.loaderContainer, style]}>
            <ActivityIndicator size={size} color={color} />
        </View>
    );
};

export default Loader;

const styles = StyleSheet.create({
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.SURFACE,
    },
});
