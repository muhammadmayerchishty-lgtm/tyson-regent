const Stripe=require('stripe')
const {paid}=require('./orders')
module.exports=async(req,res)=>{
 const chunks=[]
 for await(const chunk of req)chunks.push(chunk)
 let event
 try{event=new Stripe(process.env.STRIPE_SECRET_KEY).webhooks.constructEvent(Buffer.concat(chunks),req.headers['stripe-signature'],process.env.STRIPE_WEBHOOK_SECRET)}
 catch{return res.status(400).end()}
 if(event.type==='checkout.session.completed'&&event.data.object.metadata?.order)await paid(event.data.object)
 res.status(200).end()
}
module.exports.config={api:{bodyParser:false}}
