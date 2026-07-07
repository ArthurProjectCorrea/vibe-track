"use server";

import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import { createTaskSchema, updateTaskSchema } from "@/lib/schemas/tasks";
import { revalidatePath } from "next/cache";

export async function createTask(prevState: unknown, formData: FormData) {
  const parsed = createTaskSchema.safeParse({
    title: formData.get("title"),
    status_id: formData.get("status_id"),
    content: formData.get("content") || "",
  });

  if (!parsed.success) {
    return {
      error: "Dados inválidos",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Não autorizado" };
  }

  const { error } = await supabase.from("tasks").insert({
    title: parsed.data.title,
    content: parsed.data.content,
    status_id: parsed.data.status_id,
    created_by: user.id,
    order: parsed.data.order,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/board");
  return { success: true };
}

export async function updateTask(
  id: string,
  data: Partial<{
    title: string;
    content: string;
    status_id: string;
    order: number;
  }>,
) {
  const parsed = updateTaskSchema.safeParse(data);

  if (!parsed.success) {
    return {
      error: "Dados inválidos",
      details: parsed.error.flatten().fieldErrors,
    };
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Não autorizado" };
  }

  const { error } = await supabase
    .from("tasks")
    .update(parsed.data)
    .eq("id", id)
    .eq("created_by", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/board");
  return { success: true };
}

export async function deleteTask(id: string) {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Não autorizado" };
  }

  const { error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", id)
    .eq("created_by", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/board");
  return { success: true };
}
