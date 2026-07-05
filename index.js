const dns = require('dns')
dns.setServers(['8.8.8.8', '1.1.1.1'])
if(process.env.NODE_ENV!=='PRODUCTION')
    {require('dotenv').config();}


const mongoose = require('mongoose')
const express= require('express')
const path=require('path')
const engine=require('ejs-mate')
const methodOverride=require('method-override')
const session=require('express-session')
const { MongoStore } = require('connect-mongo');
const flash=require('connect-flash')
const passport=require('passport')
const passportLocal=require('passport-local')
const sanitizeV5 = require('./Utilities/mongoSanitizeV5.js')
const helmet=require('helmet')

const expressError=require('./Utilities/expressError')
const wrapAsync=require('./Utilities/wrapAsync')
const isLoggedIn=require('./middleware')

const {homestayJoischema,reviewJoischema}=require('./joischema/joischema')

const homestayRouter=require('./routes/homestayroutes')
const reviewsRouter=require('./routes/reviewsroutes')
const usersRouter=require('./routes/usersroutes')
const User=require('./models/users')
const AtlasURL=process.env.MONGO_ATLAS_URL
const dbUrl=process.env.MONGO_ATLAS_URL || 'mongodb://127.0.0.1:27017/homestayDB'
const secret = process.env.SECRET || 'thisshouldbeabettersecret!'; // ADD THIS LINE
mongoose.connect(dbUrl)
const db=mongoose.connection
db.on('error',console.error.bind(console,'connection error'))
db.once('open',()=>{
    console.log("Database Connected")
})


const app=express()
app.set('query parser', 'extended');

const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Serving on port ${port}`)
});
const store = MongoStore.create({
    mongoUrl: dbUrl,
    touchAfter: 24 * 60 * 60,
    crypto: {
        secret: secret
    }
});
store.on('error',function(e){
    console.log('SESSION STORE ERROR',e)
})
const sessionConfig={
    store,
    name:'homestayid',
    secret:secret,
    resave:false,
    saveUninitialized:true,
    cookie:{
        httpOnly:true,
        secure:false,
        expires: Date.now()+1000*60*60*24*7
    }
}
app.use(helmet())
const scriptSrcUrls = [
    "https://stackpath.bootstrapcdn.com/",
    "https://kit.fontawesome.com/",
    "https://cdnjs.cloudflare.com/",
    "https://cdn.jsdelivr.net",
    "https://cdn.maptiler.com/",
];
const styleSrcUrls = [
    "https://kit-free.fontawesome.com/",
    "https://stackpath.bootstrapcdn.com/",
    "https://fonts.googleapis.com/",
    "https://use.fontawesome.com/",
    "https://cdn.jsdelivr.net",
    "https://cdn.maptiler.com/"
];
const connectSrcUrls = [
    "https://api.maptiler.com/",
    "https://cdn.jsdelivr.net",
    "https://cdn.maptiler.com"
];
const fontSrcUrls = [];
app.use(
    helmet.contentSecurityPolicy({
        directives: {
            defaultSrc: [],
            connectSrc: ["'self'", ...connectSrcUrls],
            scriptSrc: ["'unsafe-inline'", "'self'", ...scriptSrcUrls],
            styleSrc: ["'self'", "'unsafe-inline'", ...styleSrcUrls],
            workerSrc: ["'self'", "blob:"],
            objectSrc: [],
            imgSrc: [
                "'self'",
                "blob:",
                "data:",
                "https://res.cloudinary.com",
                "https://images.unsplash.com/",
                "https://api.maptiler.com/"
            ],
            fontSrc: ["'self'", ...fontSrcUrls],
        },
    })
);

app.use(session(sessionConfig))
app.use(passport.initialize())
app.use(passport.session())
passport.use(new passportLocal(User.authenticate()))
passport.serializeUser(User.serializeUser())
passport.deserializeUser(User.deserializeUser())
app.use(flash())

app.use(methodOverride('_method'))
app.use(express.urlencoded({ extended: true }))

app.set('views',path.join(__dirname,'views'))
app.use(express.static(path.join(__dirname,'public')))
app.use(sanitizeV5({ replaceWith: '_' }));
app.set('view engine','ejs')
app.engine('ejs',engine)

app.use((req,res,next)=>{
    res.locals.returnTo=req.returnTo
    res.locals.success=req.flash('success')
    res.locals.error=req.flash('error')
    res.locals.currentUser=req.user
    next()
})

app.use('/homestays',homestayRouter)
app.use('/homestays/:id/reviews',reviewsRouter)
app.use('/users',usersRouter)



app.get('/',(req,res)=>{
    res.render('home')
})

app.use((req,res,next)=>{
    next(new expressError('Page Not Found',404))
})

app.use((err,req,res,next)=>{
    const{status=500}=err
    if (!err.message) err.message="Something went wrong :<"
    res.status(status).render('error',{err})
})
module.exports = app