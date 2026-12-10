import React from 'react';
import { StyleSheet, View, Image, TouchableOpacity } from 'react-native';
import { Edit } from 'lucide-react-native';
import { COLORS, RF } from '../../../shared/constant';

const ProfileAvatar = ({ uri, onPress }) => {
    return (
        <View style={styles.avatarContainer}>
            <TouchableOpacity style={styles.avatarBorder} onPress={onPress}>
                <Image
                    source={{ uri: uri?.uri || uri || 'https://i.pravatar.cc/150?u=profile' }}
                    style={styles.avatarImage}
                />
                <View style={styles.editIconBadge}>
                    <Edit size={RF(12)} color={COLORS.BLACK} />
                </View>
            </TouchableOpacity>
        </View>
    );
};

export default ProfileAvatar;

const styles = StyleSheet.create({
    avatarContainer: {
        alignItems: 'center',
        marginTop: RF(20),
        marginBottom: RF(20),
    },
    avatarBorder: {
        width: RF(120),
        height: RF(120),
        borderRadius: RF(60),
        borderWidth: 3,
        borderColor: COLORS.PRIMARY,
        padding: 5,
        position: 'relative',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
        borderRadius: RF(55),
    },
    editIconBadge: {
        position: 'absolute',
        bottom: 5,
        right: 5,
        backgroundColor: COLORS.PRIMARY,
        width: RF(26),
        height: RF(26),
        borderRadius: RF(13),
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.BACKGROUND,
    },
});
