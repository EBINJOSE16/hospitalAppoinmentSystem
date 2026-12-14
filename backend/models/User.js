const mongoose = require("mongoose")
const  bcrypt = require("bcrypt")

const userSchema = new mongoose.Schema({
    fullname:{
        type:String,
        minlength:[2,"fullname should contain min 2"],
        required:[true,"please enter fullname"],
        maxlength:[50,"fullname should only contain 50"]
    },
      email:{
        type:String,
        require:[true,"please enter email"],
        unique:[true,"this email already exists"],
        trim:true,
        lowercase:true
    },
      password:{
        type:String,
        minlength:[2,"password should contain min 2"],
        required:[true,"please enter password"],
       
  },
  profilePhoto:{
    type:String,
  },
   role:{
    type: String,
    enum: ['admin', 'doctor', 'user'],
    default: 'user',

},
  // For role "doctor": the doctor profile this login belongs to
  doctorProfile:{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
  },
status:{
    type: Boolean,
    default:true,
},
  // The one main admin (set by `npm run seed`). Only this admin can approve new
  // admins and manage other admins, and nobody can deactivate or demote it.
  isSuperAdmin:{
    type: Boolean,
    default: false,
  },
},{
  timestamps:true
})

userSchema.pre("save", async function() {
if(this.isModified('password')){
  this.password = await bcrypt.hash(this.password, 10);
}
  
}
);

const  User = mongoose.model("User",userSchema);
module.exports =User;