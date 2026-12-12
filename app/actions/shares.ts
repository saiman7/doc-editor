"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

export async function shareDocument(documentId: string, email: string) {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@")) {
    throw new Error("Please enter a valid email address.");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  if (cleanEmail === user.email?.toLowerCase()) {
    throw new Error("You already own this document.");
  }

  const { error } = await supabase
    .from("document_shares")
    .insert({ document_id: documentId, shared_with_email: cleanEmail });

  if (error) {
    if (error.code === "23505")
      throw new Error("Already shared with this user.");
    throw new Error(error.message);
  }

  revalidatePath(`/doc/${documentId}`);
}

export async function revokeShare(shareId: string, documentId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("document_shares")
    .delete()
    .eq("id", shareId);
  if (error) throw new Error(error.message);
  revalidatePath(`/doc/${documentId}`);
}
