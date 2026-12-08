import express from 'express';
import bcrypt from 'bcrypt';
import User from '../models/User.js';

const router=express.Router();

//Register
router.post('/register',async(req,res,next)=>{
    try{
        const {username,password}=req.body;
        if(typeof username!=='string' || typeof password!=='string'){
            return res.status(400).json({
                message:"Username and password required"
            })
        }
        const cleanUsername=username.trim();

        if(!/^[a-zA-Z0-9_]{3,20}$/.test(cleanUsername)){
            return res.status(400).json({
                message:"Username must be 3-20 characters and contain only lettes,numbers and underscores"
            })
        }
        if(password.length<8){
            return res.status(400).json({
                message:"Password must be atleast 8 characters"
            })
        }
        const existingUser=await User.findOne({
            username:cleanUsername
        });
        if(existingUser){
            return res.status(400).json({
                message:"Username already exists"
            })
        }
        const hashedPassword=await bcrypt.hash(password,12);

        //create a user
        await User.create({
            username:cleanUsername,
            password:hashedPassword
        });
        res.status(201).json({
            message:"Registration successfull. Please login"
        })
    }catch(error){
        if(error.code===11000){
            return res.status(409).json({
                message:"Username already exists"
            })
        }
        next(error);
    }
})

//login
router.post('/login',async(req,res,next)=>{
    try{
        const {username,password}=req.body;
        if(typeof username !=='string' || typeof password !=='string'){
            return res.status(400).json({
                message:"Username and password required"
            })
        }
        const user=await User.findOne({
            username:username.trim()
        }).select('+password');

        if(!user){
            return res.status(401).json({
                message:"Invalid username or password"
            })
        }
        //compare password
        const isMatch=await bcrypt.compare(password,user.password);
        if(!isMatch){
            return res.status(401).json({
                message:"Invalid username or password"
            })
        }

        //create new session
        req.session.regenerate((error)=>{
            if(error){
                return next(error)
            }
            req.session.userId=user._id.toString();
            req.session.save((error)=>{
                if(error){
                    return next(error)
                }
                res.json({
                    message:"Login successful",
                    username:user.username 
                })
            })
        })
    }catch(error){
        next(error)
    }
})

//get logged-in user
router.get('/getUser',async(req,res,next)=>{
    try{
        if(!req.session.userId){
            return res.status(401).json({
                message:"Please Login"
            })
        }
        const user=await User.findById(req.session.userId);
        if(!user){
            return res.status(401).json({
                message:"User not found"
            })
        }
        res.json({
            username:user.username
        })
    }catch(error){
        next(error)
    }
})

//logout
router.post('/logout',(req,res,next)=>{
    req.session.destroy((error)=>{
        if(error){
            return next(error)
        }
        res.clearCookie('connect.sid',{
            httpOnly:true,
            sameSite:'lax',
            path:'/'
        })
        res.json({
            message:"Logged out successfully"
        })
    })
})


export default router;