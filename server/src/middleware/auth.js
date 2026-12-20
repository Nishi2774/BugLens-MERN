import jwt from 'jsonwebtoken';
import User from '../models/User.js';
export default async function auth(req,res,next){
  const token=req.headers.authorization?.startsWith('Bearer ')?req.headers.authorization.slice(7):null;
  if(!token) return res.status(401).json({message:'Authentication required'});
  try{const decoded=jwt.verify(token,process.env.JWT_SECRET);req.user=await User.findById(decoded.id).select('_id name email role');if(!req.user)return res.status(401).json({message:'Account not found'});next();}
  catch{return res.status(401).json({message:'Invalid or expired token'});}
}
