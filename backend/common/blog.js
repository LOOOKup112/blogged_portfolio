const blogModel = require("../models/blog");
const { handleFileAttachment, handleFileDetachment } = require("../utils/files");
const { paginatedAggregation, finalAggregatedData } = require("../utils/paginatedAggregation");

class Blog {
  mapBlog = async (data, model, user) => {
  const likedUsers = new Set(model.likes.map((l) => l.toString()));

  if (data.title) model.title = data.title;
  if (data.slug) model.slug = data.slug;
  if (data.body) model.body = data.body;
  if (user) model.author = user._id;
  if (data.status) model.status = data.status;
  if (data.isDeleted) model.isDeleted = true;
  if (data.tags) model.tags = data.tags;
  if (data.category) model.category = data.category;
  if (data.thumbnail) model.thumbnail = data.thumbnail;

  // Data.like is user id who liked the post
  if (data.like) {
    const likeIdString = data.like.toString();
    if (likedUsers.has(likeIdString)) {
      // If the user already liked the post, remove their like
      likedUsers.delete(likeIdString);
    } else {
      // If the user didn't like the post, add their like
      likedUsers.add(likeIdString);
    }
  }
  model.likes = Array.from(likedUsers);
  if (data.views) model.views += 1;
  return model;
  }

  create = async (req, res, next) => {
    try {
		let { body: data, uploadedFiles, user } = req
		const dataWithPhotos = handleFileAttachment(req, data, {
			attachmentKey: { thumbnail: 'thumbnail' },
			constraints: { thumbnail: 0},
		})
      try {
        const modelDeBlog = new blogModel()
        const mappedBlog = await this.mapBlog(dataWithPhotos, modelDeBlog, user)
        await mappedBlog.save()
        return res.send('Blog created successfully')
      } catch (error) {
        handleFileDetachment(uploadedFiles)
        return next(error)
      }
    } catch (error) {
      next(error)
    }
  }

  update = async (req,res,next) => {
    try {
      let { body: data, uploadedFiles, user } = req
      const dataWithPhotos = handleFileAttachment(req, data, {
        attachmentKey: { thumbnail: 'thumbnail' },
        constraints: { thumbnail: 0},
      })
      try {
        const blog = await blogModel.findOne({
          id:data.id
        })
        if(!blog) return next(`Blog doesn't match`)
        const mappedBlog = await this.mapBlog(dataWithPhotos, blog, user)
        await mappedBlog.save()
        handleFileDetachment([blog.thumbnail])
        return res.json('Blog updated successfully')
      } catch (error) {
        handleFileDetachment(uploadedFiles)
        return next(error)
      }
    } catch (error) {
       return next(error)
    }
  }

  delete = async (req,res,next) => {
    try {
      const { params: {postId} } = req
      const blog = await blogModel.findByIdAndDelete(postId)
      handleFileDetachment([blog.thumbnail])
      return res.json('Blog deleted successfully')
    } catch (error) {
      return next(error)
    }
  }

  readOne = async (req,res,next) => {
    try {
      const { params: {postId} } = req
      const blog = await blogModel.findById(postId)
      return res.json({
        message: 'Blog fetched successfully',
        payload: blog
      })
    } catch (error) {
      return next(error)
    }
  } 

  readList = async (req,res,next) => {
    try {
		  const { page, size } = req.query
      const blog = await blogModel.aggregate([
        { $match: { } },
        ...paginatedAggregation(parseInt(page), parseInt(size))
      ])
      return res.json({
        message: 'Blog list fetched successfully',
        payload:finalAggregatedData(blog)
      })
    } catch (error) {
      return next(error)
    }
  } 
}

const blogController = new Blog()
module.exports = blogController