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