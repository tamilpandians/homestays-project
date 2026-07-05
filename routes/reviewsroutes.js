const express= require('express')
const router=express.Router({mergeParams:true})
const expressError=require('../Utilities/expressError')
const wrapAsync=require('../Utilities/wrapAsync')
const {homestayJoischema,reviewJoischema}=require('../joischema/joischema')
const reviews=require('../models/reviews')
const homestaymodel=require('../models/homestay')
const {validateReview,isLoggedIn,isReviewAuthor}=require('../middleware')
const reviewController=require('../controllers/reviews')

router.delete('/:reviewID',isLoggedIn,isReviewAuthor,wrapAsync(reviewController.delete))

router.post('/',isLoggedIn,validateReview,wrapAsync(reviewController.new))

module.exports=router