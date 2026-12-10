import { View } from 'react-native'
import { RF } from '../../constant'

const Seperator = ({ height = RF(10), backgroundColor = 'transparent' }) => {
    return (
        <View style={{ height: height, backgroundColor: backgroundColor }} />
    )
}

export default Seperator
