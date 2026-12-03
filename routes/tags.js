import express from "express";
import Joi from "joi";

import authMiddleware from "../middleware/auth.js";
import Tags from "../models/tags.js";

const router = express.Router();

function validateTag(body) {
  const schema = Joi.object({
    name: Joi.string().trim().min(1).max(50).required(),
  });
  return schema.validate(body);
}

router.get("/tags", authMiddleware, async (req, res) => {
  const tags = await Tags.find().sort({ name: 1 });
  res.status(200).render("tags/tags", {
    title: "Tags",
    tags,
    err: req.query.err || null,
  });
});

router.post("/tags", authMiddleware, async (req, res) => {
  const { error, value } = validateTag(req.body);
  if (error) {
    return res.redirect(`/tags?err=${encodeURIComponent(error.details[0].message)}`);
  }

  try {
    await new Tags({ name: value.name }).save();
    res.redirect("/tags");
  } catch (err) {
    const message = err.code === 11000 ? "Tag already exists" : "Failed to create tag";
    res.redirect(`/tags?err=${encodeURIComponent(message)}`);
  }
});

router.post("/tags/:id/delete", authMiddleware, async (req, res) => {
  await Tags.findByIdAndDelete(req.params.id);
  res.redirect("/tags");
});

export { validateTag };
export default router;
