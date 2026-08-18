const express = require("express");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

dotenv.config();

const app = express();
const port = 4620;

app.use(express.json());

const connectDb = async () => {
    const connectUrl = "mongodb://localhost:27017/sammy" || process.env.DB_URL;
    await mongoose.connect(connectUrl);
    console.log("db is now active and running")

}

connectDb();

app.get("/", (_, res) => {
    res.send("home");
});


const UserSchema = new mongoose.Schema({
    email: {type: String },
    userName: {type: String },
    pin: {type: String},
},{timestamps : true
});

const UserModel = mongoose.model("user", UserSchema);

app.post("/signup", async (req, res) => {
const {email, pin, name} = req.body;

if (!email || !pin || !name ){
    return res.status(400).json({
        message: "please fill all fields",
        data: null
    })
}

const emailUsed = await UserModel.findOne({email: email});
if(emailUsed){
    return res.status(409).json({
        message: "email already exist",
        data: null
    })
}


const user = await UserModel.create({
    email,
    pin,
    userName: name,
});


return res.status(201).json({
    message: "user created successfullly", data: 
    user
});

});

app.post("/login", async (req, res) => {
    const { email, pin } = req.body;

    if(!email || !pin ) {

       return res.status(400).json({
        message: "kindly attend to all fields",
        data: null
       })
    }

    const user = await UserModel.findOne({email: email});
if(!user){
    return res.status(404).json({
        message: "user not found",
        data: null
    })
}
return res.status(200).json({
    message: "succesful login",
    data: user
})
});

app.post("/verify", async (req, res)=>{
    const{pin, email} = req.body;
    if(!pin || !email){
        return res.status(400).json({
            message: "check your login details",
            data: null,
        
        })
    }
      const user = await UserModel.findOne({ email: email });
    if (!user) {
        return res.status(404).json({
            message: "user not found",
            data: null
        })
    }
    if (user.isVerified){
    return res.status(200).json({
    message: "verified succesfully, you can then proceed to log in",
    data: user
})
    }
     user.isVerified = true;
    await user.save();
    return res.status(200).json({})
})


app.listen(port, () => {
    console.log("server is running successfuly");
});