import { db } from "../database/db";
import type { LearningMaterial } from "../database/db";

export async function saveMaterial(
  material: LearningMaterial
) {
  return await db.learningMaterials.add(material);
}

export async function getAllMaterials() {
  return await db.learningMaterials
    .orderBy("createdAt")
    .reverse()
    .toArray();
}

export async function deleteMaterial(id: number) {
  return await db.learningMaterials.delete(id);
}