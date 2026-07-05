const express= require('express')
const router=express.Router()
const expressError=require('../Utilities/expressError')
const wrapAsync=require('../Utilities/wrapAsync')
const homestaymodel=require('../models/homestay')
const {isLoggedIn}=require('../middleware')
const {validateHomestay,isAuthor}=require('../middleware')
const homestaycontroller=require('../controllers/homestay')
const homestay = require('../models/homestay')
const multer=require('multer')
const {cloudinary,storage}=require('../cloudinary/index')
const upload=multer({storage})


router.route('/')
    .get(homestaycontroller.index)
    .post(isLoggedIn,upload.array('image'),validateHomestay,homestaycontroller.createNew)


router.get('/new',isLoggedIn,homestaycontroller.renderNewForm)


router.route('/:id')
    .get(homestaycontroller.get)
    .put(isLoggedIn,isAuthor,upload.array('image'),validateHomestay,homestaycontroller.update)
    .delete(isLoggedIn, isAuthor,homestaycontroller.delete)

router.get('/:id/edit',isLoggedIn,isAuthor,homestaycontroller.edit)




module.exports=router