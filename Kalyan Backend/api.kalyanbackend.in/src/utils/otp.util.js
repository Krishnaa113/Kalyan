
class OtpUtility {
    /**
     * Generates a 4 digit OTP
     * @returns {string} The generated OTP
     */
    static generateOtp() {
        return Math.floor(1000 + Math.random() * 9000).toString();
    }
}

export default OtpUtility;
