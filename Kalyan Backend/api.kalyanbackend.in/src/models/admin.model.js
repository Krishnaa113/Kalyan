import mongoose from "mongoose";

const adminSchema = new mongoose.Schema({
    name:{
        type: String,
    },
    email:{
        type: String,
    },
    phone:{
        type: String,
    },
    password:{
        type: String,
    },
    permissions:[
        {
            type: String,
        }
    ],
    userType:{
        type: String,
        enum:["SuperAdmin","Admin"],
        default:"Admin"
    },
    status:{
        type:String,
        enum:["Active","Inactive"],
        default:"Active"
    },
    image:{
        type: String,
    },
    disable:{
        type: Boolean,
        default:false
    }
},{timestamps:true});

const AdminModel = mongoose.model("Admin", adminSchema);

export default AdminModel;
