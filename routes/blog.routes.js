import express from "express";

const blogRouter = express.Router()

blogRouter.get("/add-blog", (req, res) => {
    res.render("addBlog", { user: req.user || null });
});
blogRouter.post("/create-blog", (req, res) => {
    console.log(req.body);
});

export default blogRouter