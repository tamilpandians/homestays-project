const usermodel=require('../models/users')

module.exports.registerForm=(req,res)=>{
    res.render('users/register')
}
module.exports.register=async(req,res)=>{
    try{
    const {username,password,email}=req.body
    const User = new usermodel({username, email})
    const registeredUser= await usermodel.register(User,password)
    req.login(registeredUser,(err)=>{
        if(err){
            return next(err)
        }
        req.flash('success','Successfully Registered')
        res.redirect('/homestays')
    })
    

    }
    catch(e){
        req.flash('error',e.message)
        res.redirect('/users/register')
    }
    
}

module.exports.loginForm=(req,res)=>{
    res.render('users/login')
}

module.exports.login=(req,res)=>{
    req.flash('success','Login Success !')
    const redirect=res.locals.returnTo || '/homestays'
    res.redirect(redirect)
}

module.exports.logout=(req,res)=>{
    req.logout(function(err){
        if(err){
            return next(err)
        }
    req.flash('success','Goodbye !!!')
    res.redirect('/homestays')})
}