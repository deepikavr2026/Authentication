import express from 'express';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import isAuthenticated from './middleware/isAuthenticated.js';

dotenv.config();

if(!process.env.MONGO_URI || !process.env.SESSION_SECRET){
    throw new Error('MONGO_URI and SESSION_SECRET must be configured')
}

const app=express();
const __filename=fileURLToPath(import.meta.url);
const __dirname=path.dirname(__filename);

app.use(express.json());
app.use(express.urlencoded({extended:true}));

//session
app.use(session({
    name:'connect.sid',
    secret:process.env.SESSION_SECRET,
    resave:false,
    saveUninitialized:false,
    store:MongoStore.create({
        mongoUrl:process.env.MONGO_URI,
        collectionName:'sessions',
        ttl:24*60*60
    }),
    cookie:{
        httpOnly:true,
        sameSite:'lax',
        path:'/'
    }
}));

app.use(express.static(path.join(__dirname,"public")));

app.use('/api/auth',authRoutes);

app.get('/',(req,res)=>{
    res.redirect('/login')
});

app.get('/login',(req,res)=>{
    res.sendFile(path.join(__dirname,'public','login.html'))
})

app.get('/register',(req,res)=>{
    res.sendFile(path.join(__dirname,'public','register.html'))
})

app.get('/dashboard',isAuthenticated,(req,res)=>{
    res.set('Cache-Control','no-store');
    res.sendFile(path.join(__dirname,'views','dashboard.html'));
})

app.use((error,req,res,next)=>{
    console.log(error);
    res.status(500).json({
        message:"Internal server error"
    })
})

const startServer=async()=>{
    await connectDB();
    const PORT=process.env.PORT || 3000;
    app.listen(PORT,()=>{
        console.log(`Server running at http://localhost:${PORT}`); 
    })
}

startServer();