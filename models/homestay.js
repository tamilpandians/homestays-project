const mongoose=require('mongoose')
const reviews = require('./reviews')
const Schema=mongoose.Schema
const imageSchema= new Schema({
            url:String,
            filename:String
        }

)
imageSchema.virtual('thumbnail').get(function(){
    return this.url.replace('/upload','/upload/w_253')
})
const opts = { toJSON: { virtuals: true } };
const homestayschema= new Schema(
    {
        title:String,
        price:Number,
        images:[imageSchema],
        description:String,
        location:String,
        geometry: {
        type: {
            type: String,
            enum: ['Point'],
            required: true
        },
        coordinates: {
            type: [Number],
            required: true
        }
        },
        reviews:[{
            type:mongoose.Schema.Types.ObjectId,
            ref:'reviews'
        }],
        author:{
            type:Schema.Types.ObjectId,
            ref:'users'
        }
}, opts);
homestayschema.virtual('properties.popUpMarkup').get(function () {
    return `
    <strong><a href="/homestays/${this._id}">${this.title}</a></strong>
    <p>${this.description.substring(0, 20)}...</p>`
});
homestayschema.post('findOneAndDelete',async(homestay)=>{
    if(homestay){
        console.log('Hellow')
        await reviews.deleteMany({
            _id:{
            $in:homestay.reviews
        }
    })
    }
})

module.exports=mongoose.model('homestay',homestayschema)