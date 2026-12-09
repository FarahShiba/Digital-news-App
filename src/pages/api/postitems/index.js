import dbConnect from "../../../../config/db";
import { allowAdminRequest } from "../../../../config/admin";
import PostItem from "../../../../models/PostItem";

export default async function handler(req, res) {
  const create = req.method === "POST";
  if (!create && !["GET", "HEAD"].includes(req.method)) {
    res.setHeader("Allow", "GET, HEAD, POST");
    return res.status(405).end();
  }
  if (create && !allowAdminRequest(req, res)) return;
  try {
    await dbConnect();
    const data = create ? await new PostItem(req.body).save() : await PostItem.find();
    return res.status(create ? 201 : 200).json({ success: true, data });
  } catch (error) {
    const status = error.name === "ValidationError" ? 400 : 500;
    return res.status(status).json({ success: false, error: "Unable to process posts" });
  }
}
