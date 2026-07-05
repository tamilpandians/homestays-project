const homestaymodel=require('../models/homestay')
const wrapAsync=require('../Utilities/wrapAsync')
const {cloudinary}=require('../cloudinary/index')
const maptilerClient=require('@maptiler/client')
maptilerClient.config.apiKey=process.env.MAPTILER_API_KEY

module.exports.index=wrapAsync(async(req,res)=>{
    const homestays=await homestaymodel.find({}).populate('author')
    res.render('homestays/index',{homestays})
})

module.exports.renderNewForm=wrapAsync(async(req,res)=>{

    res.render('homestays/new')
})

module.exports.get=wrapAsync(async(req,res)=>{
    const homestay=await homestaymodel.findById(req.params.id).populate({path:'reviews',populate:{path:'author'}}).populate('author')
    console.log(homestay)
    if(!homestay){
        req.flash('error',"Can't find the Homestay")
        return res.redirect('/homestays')
    }
    res.render('homestays/show',{homestay})

})

module.exports.createNew=wrapAsync(async(req,res)=>{
    const geoData = await maptilerClient.geocoding.forward(req.body.location, { limit: 1 });
    console.log(geoData)
    if (!geoData.features?.length) {
        req.flash('error', 'Could not geocode that location. Please try again and enter a valid location.');
        return res.redirect('/campgrounds/new');}
    const newstay= new homestaymodel(req.body)
    newstay.geometry = geoData.features[0].geometry;
    newstay.location = geoData.features[0].place_name;
    newstay.images=req.files.map(f=>({url:f.path,filename:f.filename}))
    newstay.author=req.user._id,
    await newstay.save()
    console.log(newstay)
    req.flash('success','Campground successfully created')
    res.redirect(`/homestays/${newstay._id}`)

})

module.exports.edit=wrapAsync(async(req,res)=>{
    const {id}=req.params
    const homestay=await homestaymodel.findById(id)
    if(!homestay){
        req.flash('error',"Can't find the Homestay")
        return res.redirect('/homestays')
    }
    res.render('homestays/edit',{homestay})

})

module.exports.update=wrapAsync(async function(req,res){
    const geoData = await maptilerClient.geocoding.forward(req.body.location, { limit: 1 });
    if (!geoData.features?.length) {
        req.flash('error', 'Could not geocode that location. Please try again and enter a valid location.');
        return res.redirect(`/campgrounds/${id}/edit`);}
    const  {id} = req.params
    const updatedstay =await homestaymodel.findByIdAndUpdate(id,req.body,{new:true,runValidators:true})
    updatedstay.geometry = geoData.features[0].geometry;
    updatedstay.location = geoData.features[0].place_name;
    const newImages=req.files.map(f=>({url:f.path,filename:f.filename}))
    updatedstay.images.push(...newImages)
    await updatedstay.save()
    if(req.body.deleteImages){
        for (let filename of req.body.deleteImages){
            await cloudinary.uploader.destroy(filename)
        }
        await updatedstay.updateOne({$pull:{images:{filename:{$in:req.body.deleteImages}}}})
    }
    req.flash('success','Homestay successfully updated')
    res.redirect(`/homestays/${updatedstay._id}`)
})

module.exports.delete=wrapAsync(async(req,res)=>{
    const {id}=req.params
    await homestaymodel.findByIdAndDelete(id)
    req.flash('success','Homestay successfully deleted')
    res.redirect('/homestays')
})