const express = require("express");
const {upload} = require("./upload");
const path = require("path");
const cors = require("cors");
const multer = require("multer");

const app = express();
app.use(cors());
const folderLocation = path.join(__dirname, "uploads");
app.use("/uploads",express.static(folderLocation));
//const upload = multer({dest:"uploads/"});

app.get("/",(req,res) => {
    res.end("Api is working...");
});

app.post("/upload/file" ,upload.single("image"), (req,res) => {
    return res.json( { message : "File uploaded", data : req.file});
});

app.post("/upload/files" , upload.array("images", 10), (req, res) => {
    return res.json({ message: "Files uploaded", data : req.files});
})


app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError){
        switch(err.code){
            case "LIMIT_FILE_SIZE":
                return res.status(400).json({ message : "error : File too large! Maximun size is 2MB."});
            default :
                return res.status(400).send({ message : `Multer Error : ${err.message}`});
        }
    }else{
        return res.status(400).json({message : err.message});
    }

});

app.listen(3000, () => {
    console.log(`server is running on http://localhost:3000`);
});

