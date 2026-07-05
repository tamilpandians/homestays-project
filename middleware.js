const {homestayJoischema,reviewJoischema}=require('./joischema/joischema')
const expressError=require('./Utilities/expressError')
const homestaymodel=require('./models/homestay')
const reviews=require('./models/reviews')

module.exports.isLoggedIn=(req,res,next)=>{
    if(!req.isAuthenticated()){
        req.session.returnTo=req.originalUrl
        req.flash('error','Login Required')
        return res.redirect('/users/login')
    }
    next()
}
module.exports.storeReturnTo = (req, res, next) => {
    if (req.session.returnTo) {
        res.locals.returnTo = req.session.returnTo;
    }
    next();
}

module.exports.validateHomestay=(req,res,next)=>{
    const {error}=homestayJoischema.validate(req.body)
    
    if(error){
        const msg=error.details.map(el=>{return(el.message)}).join(',')
        throw new expressError(msg,400)
        
    }
    else{
        next()
    }

}
module.exports.isAuthor=async(req,res,next)=>{
    const {id}=req.params
    const homestay=await homestaymodel.findById(id)
    if(!homestay.author.equals(req.user._id)){
        req.flash('error','Sorry, you do not have permission to do this !')
        return res.redirect(`/homestays/${id}`)
    }
    next()

}
module.exports.isReviewAuthor=async(req,res,next)=>{
    const {id,reviewID}=req.params
    const review=await reviews.findById(reviewID)
    console.log(review)
    if(!review.author.equals(req.user._id)){
        req.flash('error','Sorry, you do not have permission to do this !')
        return res.redirect(`/homestays/${id}`)
    }
    next()

}


module.exports.validateReview=(req,res,next)=>{
    const {error}=reviewJoischema.validate(req.body)
    if(error){
        const msg=error.details.map(el=>{return(el.message)}).join(',')
        throw new expressError(msg,400)
    }
    else{
        next()
    }
}