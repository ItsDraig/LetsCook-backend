import type { VercelRequest, VercelResponse } from "@vercel/node";
import { supabase } from "../lib/supabase.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const userId = req.headers["x-user-id"] as string;

  if (!userId) {
    return res.status(401).json({ error: "Missing user ID" });
  }

  // GET — fetch all saved recipes for a user
  if (req.method === "GET") {
    const { data, error } = await supabase
      .from("saved_recipes")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json(data);
  }

  // POST — save a recipe
  if (req.method === "POST") {
    const recipe = req.body;

    const { data, error } = await supabase
      .from("saved_recipes")
      .upsert({
        user_id:     userId,
        recipe_id:   recipe.id,
        title:       recipe.title,
        image:       recipe.image,
        time:        recipe.time,
        difficulty:  recipe.difficulty,
        tags:        recipe.tags,
        missing:     recipe.missing,
        ingredients: recipe.ingredients,
        description: recipe.description,
      })
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(data);
  }

  // DELETE — remove a saved recipe
  if (req.method === "DELETE") {
    const { recipe_id } = req.body;

    const { error } = await supabase
      .from("saved_recipes")
      .delete()
      .eq("user_id", userId)
      .eq("recipe_id", recipe_id);

    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ error: "Method not allowed" });
}