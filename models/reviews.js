const mongoose=require('mongoose')

const reviewSchema= new mongoose.Schema({
    body:String,
    rating:Number,
    author:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'users'
    }
})

module.exports= mongoose.model('reviews',reviewSchema)