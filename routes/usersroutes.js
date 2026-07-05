const express= require('express')
const router=express.Router()
const usermodel=require('../models/users')
const wrapAsync=require('../Utilities/wrapAsync')
const passport=require('passport')
const { storeReturnTo } = require('../middleware');
const userController=require('../controllers/users')

router.route('/register')
    .get(userController.registerForm)
    .post(wrapAsync(userController.register))

router.route('/login')
    .get(userController.loginForm)
    .post(storeReturnTo,passport.authenticate('local',{failureFlash:true,failureRedirect:'/users/login'}),userController.login)

router.get('/logout',userController.logout)

module.exports=router