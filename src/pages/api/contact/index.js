import dbConnect from "../../../../config/db";
import { allowAdminRequest } from "../../../../config/admin";
import Contact from "../../../../models/Contact";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  if (req.method === "GET" || req.method === "HEAD") {
    if (!allowAdminRequest(req, res)) return;
    try {
      await dbConnect();
      return res.status(200).json(await Contact.find());
    } catch {
      return res.status(500).json({ message: "Unable to retrieve messages" });
    }
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, HEAD, POST");
    return res.status(405).end();
  }
  const { name, email, subject, message } = req.body || {};
  if (![name, email, subject, message].every(value => typeof value === "string" && value.trim())) {
    return res.status(400).json({ message: "Please fill all the fields" });
  }
  try {
    await dbConnect();
    const contact = await Contact.create({ name, email, subject, message });
    return res.status(201).json(contact);
  } catch {
    return res.status(500).json({ message: "Unable to save message" });
  }
}
