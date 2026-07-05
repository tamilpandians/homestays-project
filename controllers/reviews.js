const homestaymodel=require('../models/homestay')
const reviews=require('../models/reviews')

module.exports.new=async(req,res)=>{
    const thishomestay=await homestaymodel.findById(req.params.id)
    const thisreview=new reviews(req.body.review)
    thisreview.author=req.user._id
    thishomestay.reviews.push(thisreview)
    console.log(thisreview)
    await thisreview.save()
    await thishomestay.save()
    req.flash('success','Review successfully created')
    res.redirect(`/homestays/${thishomestay._id}`)
}

module.exports.delete=async(req,res)=>{
    const{id,reviewID}=req.params
    await homestaymodel.findByIdAndUpdate(id,{$pull:{reviews:reviewID}})
    await reviews.findByIdAndDelete(reviewID)
    req.flash('success','Review successfully deleted')
    res.redirect(`/homestays/${id}`)
}