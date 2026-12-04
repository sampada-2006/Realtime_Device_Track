const express=require('express');
const app=express();
const path=require("path");
//configure socketio
const http= require("http");

const socketio=require("socket.io"); 

const mongoose=require("mongoose");
require("dotenv").config(); //loads the values from .env into process.env

const Location=require("./models/Location");

const server = http.createServer(app);

//io is the main Socket.IO server instance.
//socketio() attaches socket.io to a plain Node.JS HTTP server listening on port 3000.
const io= socketio(server); 

const users={}; //Socket.IO ID : username

//color palette
const markerColors=[
  "#E74C3C",
  "#3498DB",
  "#2ECC71",
  "#9B59B6",
  "#F39C12",
  "#1ABC9C"
];
let colorIndex=0;
app.set("view engine","ejs");
app.use(express.static(path.join(__dirname,'public')));

//function gets executed whenever a new client is connected to Socket.IO server
//this function executes separately for every new client connection
//socket represents one particular client's connection.
//Every connected client gets a unique socket ID

io.on("connection", function(socket){
  socket.on("send-location",async function (data){
    const user=users[socket.id];

    const location= new Location({
      socketId: socket.id,
      username: user ? user.username : "Anonymous",
      latitude: data.latitude,
      longitude: data.longitude
    });
    try{
      await location.save();
      console.log("Location saved to MongoDB");
    } catch(err){
      console.log("Error saving location:", err);
    }
    //io.emit() broadcasts "received-location" to all connected clients
    io.emit("received-location",{id: socket.id,...data,username:user ? user.username : "Anonymous", color:user? user.color : "#3498DB"});
  });

  //we don't need to manually emit a "disconnect" event from the client, Socket.IO handles it automatically
  //Disconnecting doesn't delete location history  
  socket.on("disconnect",function(){
    delete users[socket.id];
    io.emit("user-disconnected",socket.id);
  });

  socket.on("set-username",function(username){
    const color=markerColors[colorIndex%markerColors.length];
    colorIndex++;
    users[socket.id]={
      username:username,
      color:color
    };
    console.log("Username registered: ", username);
    console.log("Assigned color: ",color);
  });
})

app.get("/",function(req,res){
  res.render("index");
});

//start server only when database is connected
mongoose.connect(process.env.MONGO_URI).then(()=>{
  console.log("Connected to mongoDB");
  server.listen(3000,()=>{console.log("Server listening at http://localhost:3000");
  }); 
}).catch((err)=>{
  console.log("MongoDB connection error:",err);
});