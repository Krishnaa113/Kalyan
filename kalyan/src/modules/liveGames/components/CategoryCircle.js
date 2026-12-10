import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image } from 'react-native';
import { COLORS, FONTS, RF } from '../../../shared/constant';

const CategoryCircle = ({ item }) => {
    return (
        <TouchableOpacity style={styles.container} activeOpacity={0.7}>
            <View style={styles.circle}>
                <Image
                    source={{ uri: item.image || 'https://i.pravatar.cc/100' }}
                    style={styles.image}
                />
            </View>
            <Text style={styles.label} numberOfLines={1}>{item.name}</Text>
        </TouchableOpacity>
    );
};

export default CategoryCircle;

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        marginHorizontal: RF(8),
        width: RF(75),
    },
    circle: {
        width: RF(60),
        height: RF(60),
        borderRadius: RF(30),
        backgroundColor: COLORS.PRIMARY,
        marginBottom: RF(8),
        overflow: 'hidden',
        borderWidth: 1.5,
        borderColor: COLORS.PRIMARY,
    },
    image: {
        width: '100%',
        height: '100%',
    },
    label: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: RF(11),
        fontFamily: FONTS.REGULAR,
        textAlign: 'center',
    },
});
