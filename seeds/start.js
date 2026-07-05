require('dotenv').config();
const mongoose = require('mongoose')
const homestay=require('../models/homestay')
const cities=require("./cities")
const {descriptors,places}=require("./seedHelpers")

const dbUrl=process.env.MONGO_ATLAS_URL || 'mongodb://127.0.0.1:27017/homestayDB'
mongoose.connect(dbUrl)
.then(() => {
    console.log("Mongo Connected");
})
.catch(err => {
    console.error("Mongo Error:", err);
});

const sample=(arr)=>arr[Math.floor(Math.random()*arr.length)]
const seedDB=async()=>{
    await homestay.deleteMany()
    for (let i=0;i<25;i++){
        const random500=Math.floor(Math.random()*500)
        const randomprice=Math.floor(Math.random()*2000)+500
        const newstay= new homestay({
            author:'6a2cfb23dee7cbbccd75d37d',
            location:`${cities[random500].city}, ${cities[random500].state}`,
            title:`${sample(descriptors)} ${sample(places)}`,
            description:'Lorem, ipsum dolor sit amet consectetur adipisicing elit. Sapiente perferendis voluptas quidem nisi. Quia in aspernatur ipsa, tenetur similique laudantium, repellat corrupti, exercitationem quidem iure inventore odit dolorum modi temporibus.',
            geometry: {
                type: "Point",
                coordinates: [
                    cities[random500].longitude,
                    cities[random500].latitude,
                ]
            },
            images:[
                        {
                        url: 'https://res.cloudinary.com/dacyo2n41/image/upload/v1781260125/homestays/xeo5s4wkxg4uihavs0fx.jpg',
                        filename: 'homestays/xeo5s4wkxg4uihavs0fx'
                        },
                        {
                        url: 'https://res.cloudinary.com/dacyo2n41/image/upload/v1781260126/homestays/vznjvvtkdvjahohunvvp.jpg',
                        filename: 'homestays/vznjvvtkdvjahohunvvp'
                        }
                    ],
            price: randomprice
        })
        await newstay.save()
    }
}
seedDB()