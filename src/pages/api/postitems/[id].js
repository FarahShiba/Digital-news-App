import mongoose from "mongoose";
import dbConnect from "../../../../config/db";
import { allowAdminRequest } from "../../../../config/admin";
import PostItem from "../../../../models/PostItem";

export default async function handler(req, res) {
  const { method } = req;
  if (!["GET", "HEAD", "PUT", "DELETE"].includes(method)) {
    res.setHeader("Allow", "GET, HEAD, PUT, DELETE");
    return res.status(405).end();
  }
  if ((method === "PUT" || method === "DELETE") && !allowAdminRequest(req, res)) return;
  const { id } = req.query;
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ success: false, error: "Invalid post ID" });
  }

  try {
    await dbConnect();
    let post;
    if (method === "PUT") {
      const fields = ["img", "category", "date", "title", "description", "avatar", "author", "top", "trending"];
      const changes = Object.fromEntries(fields.filter(key => Object.hasOwn(req.body || {}, key)).map(key => [key, req.body[key]]));
      post = await PostItem.findByIdAndUpdate(id, { $set: changes }, { new: true, runValidators: true });
    } else if (method === "DELETE") {
      post = await PostItem.findByIdAndDelete(id);
    } else {
      post = await PostItem.findById(id);
    }
    if (!post) return res.status(404).json({ success: false, error: "Post not found" });
    return res.status(200).json({ success: true, data: method === "DELETE" ? {} : post });
  } catch (error) {
    const status = ["ValidationError", "CastError"].includes(error.name) ? 400 : 500;
    return res.status(status).json({ success: false, error: "Unable to process post" });
  }
}
