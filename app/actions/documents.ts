"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export async function createDocument(
  initialTitle = "Untitled Document",
  initialContent?: any,
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    throw new Error("Unauthorized");
  }

  const defaultContent = {
    type: "doc",
    content: [{ type: "paragraph" }],
  };

  const { data, error } = await supabase
    .from("documents")
    .insert({
      owner_id: user.id,
      owner_email: user.email,
      title: initialTitle,
      content: initialContent ?? defaultContent,
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/");
  redirect(`/doc/${data.id}`);
}

export async function saveDocument(
  id: string,
  updates: { title?: string; content?: any },
) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("documents")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/");
  revalidatePath(`/doc/${id}`);
}

export async function deleteDocument(id: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("documents").delete().eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/");
}
