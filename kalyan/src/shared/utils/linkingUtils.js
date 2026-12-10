import { Linking, Alert } from 'react-native'

/**
 * Open phone dialer with number
 * @param {string} phoneNumber
 */
export const openDialer = async (phoneNumber) => {
    try {
        if (!phoneNumber) {
            Alert.alert('Error', 'Phone number is required')
            return
        }

        const url = `tel:${phoneNumber}`
        const supported = await Linking.canOpenURL(url)

        if (!supported) {
            Alert.alert('Error', 'Phone call is not supported on this device')
            return
        }

        await Linking.openURL(url)
    } catch (error) {
        console.log('openDialer error:', error)
    }
}

/**
 * Open email client with recipient
 * @param {string} email
 * @param {string} subject
 * @param {string} body
 */
export const openEmail = async (email, subject = '', body = '') => {
    try {
        if (!email) {
            Alert.alert('Error', 'Email address is required')
            return
        }

        const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
        const supported = await Linking.canOpenURL(url)

        if (!supported) {
            Alert.alert('Error', 'Email client is not available')
            return
        }

        await Linking.openURL(url)
    } catch (error) {
        console.log('openEmail error:', error)
    }
}

/**
 * Open external browser link
 * @param {string} url
 */
export const openBrowser = async (url) => {
    console.log('Attempting to open URL:', url)
    try {
        if (!url) {
            console.log('openBrowser: No URL provided')
            return
        }

        const formattedUrl = url.startsWith('http') ? url : `https://${url}`
        console.log('Formatted URL:', formattedUrl)

        // canOpenURL can sometimes fail on Android even for valid URLs 
        // if the intent filters are not perfectly matched.
        // It's often safer to just try opening it.
        try {
            await Linking.openURL(formattedUrl)
        } catch (err) {
            console.log('Linking.openURL failed, trying canOpenURL check:', err)
            const supported = await Linking.canOpenURL(formattedUrl)
            if (supported) {
                await Linking.openURL(formattedUrl)
            } else {
                Alert.alert('Error', 'Cannot open the provided URL: ' + formattedUrl)
            }
        }
    } catch (error) {
        console.log('openBrowser catch error:', error)
        Alert.alert('Error', 'Something went wrong while opening the website')
    }
}

/**
 * Open WhatsApp chat with a specific phone number
 * @param {string} phoneNumber - Phone number with country code (e.g. "919876543210")
 */
export const openWhatsApp = async (phoneNumber) => {
    try {
        if (!phoneNumber) {
            Alert.alert('Error', 'Phone number is required')
            return
        }

        // Remove spaces, dashes, and + from the number
        const cleanNumber = phoneNumber.replace(/[\s\-\+]/g, '')

        // Use https://wa.me/ — works on both platforms without
        // needing to declare the whatsapp:// scheme in AndroidManifest
        const url = `https://wa.me/${cleanNumber}`

        await Linking.openURL(url)
    } catch (error) {
        console.log('openWhatsApp error:', error)
        Alert.alert('Error', 'Could not open WhatsApp')
    }
}