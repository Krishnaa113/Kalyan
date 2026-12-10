import { Platform } from 'react-native';

/**
 * Converts a plain object into FormData.
 * Automatically handles file objects (objects with a 'uri' property).
 * 
 * @param {Object} obj - The object to convert.
 * @returns {FormData} - The generated FormData.
 */
export const objectToFormData = (obj) => {
    const formData = new FormData();

    Object.keys(obj).forEach((key) => {
        const value = obj[key];

        // Check if the value is a file object (e.g., from ImagePicker)
        if (value && typeof value === 'object' && value.uri) {
            formData.append(key, {
                uri: Platform.OS === 'android' ? value.uri : value.uri.replace('file://', ''),
                type: value.type || 'image/jpeg',
                name: value.name || `file_${Date.now()}.jpg`,
            });
        } else if (value !== null && value !== undefined) {
            // Append standard fields
            // If the value is boolean, some APIs expect string "true"/"false" or 1/0
            // But FormData usually handles simple types well.
            formData.append(key, value);
        }
    });

    return formData;
};
