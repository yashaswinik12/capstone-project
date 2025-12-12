import express from "express";
import bodyParser from "body-parser";
import multer from "multer";

const app = express();
const port =3000;

app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));
app.set("view engine", "ejs");
app.set("views", "views");

app.use(bodyParser.urlencoded({extended:true}));

// store data in array before display in homepage
let blogPosts = [];



// store image
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./uploads"); // folder where images will be saved
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});



const upload = multer({ storage: storage });



app.get("/", (req, res) => {
  res.render("index.ejs", { blogs: blogPosts });
});

app.get("/addpost",(req,res) =>{
    res.render("addpost.ejs");
})
app.get("/editpost/:id", (req, res) => {
  const id = req.params.id;
  const existingPost = blogPosts[id];

  if (!existingPost) {
    return res.send("Post not found");
  }

  res.render("editpost", { id, post: existingPost });
});

app.post("/editpost/:id", upload.single("image"), (req, res) => {
  const id = req.params.id;
  const existingPost = blogPosts[id];

  if (!existingPost) return res.send("Post not found");

  const updatedTitle = req.body.title;
  const updatedContent = req.body.description;

  const updatedImage = req.file ? req.file.filename : existingPost.image;

  blogPosts[id] = {
    title: updatedTitle,
    content: updatedContent,
    image: updatedImage,
  };

  res.redirect("/");
});



app.post("/submit", upload.single("image"), (req, res) => {
  const title = req.body.title;
  const content = req.body.description;
  const image = req.file ? req.file.filename : null;
  // store as object
  const newBlog = { title, content, image };

  blogPosts.push(newBlog);

  console.log("Blogs =", blogPosts);

  res.redirect("/");
});

app.get("/deletepost/:id", (req, res) => {
  const id = req.params.id;

  if (!blogPosts[id]) {
    return res.send("Post not found");
  }

  // Remove the post from array
  blogPosts.splice(id, 1);

  res.redirect("/");
});



app.listen(port,() =>{
    console.log("server is running on port " +port);
})