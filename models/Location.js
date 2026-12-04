const mongoose=require("mongoose");

const locationSchema = new mongoose.Schema({
  socketId:{
    type:String,
    required:true
  },
  username: {
    type: String,
    default: "Anonymous"
  },
  latitude: {
    type: Number,
    required: true
  },
  longitude: {
    type: Number,
    required: true
  }
},
/*Mongoose automatically adds two fields:
createdAt: when the document was created.
updatedAt: when the document was last updated.
Since we'll create a new document for every location update, createdAt will tell us when each location was recorded*/
{
  timestamps:true
});

module.exports=mongoose.model("Location", locationSchema);